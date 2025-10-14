import { google } from 'googleapis';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// Use dedicated Calendar OAuth envs when provided, with fallback to generic ones
function getCalendarEnv() {
  return {
    clientId:
      process.env.GOOGLE_CALENDAR_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
    clientSecret:
      process.env.GOOGLE_CALENDAR_CLIENT_SECRET ||
      process.env.GOOGLE_CLIENT_SECRET,
    redirectUri:
      process.env.GOOGLE_CALENDAR_REDIRECT_URI ||
      process.env.GOOGLE_REDIRECT_URI,
  };
}

export const generateAuthURL = async (req, res) => {
  const { clientId, clientSecret, redirectUri } = getCalendarEnv();
  if (!clientId || !clientSecret || !redirectUri) {
    return res.status(500).json({
      error:
        'Google Calendar OAuth not configured (client_id/secret/redirect missing)',
    });
  }
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );
  // Allow client to supply JWT in state so we can identify the user on callback
  let incomingState =
    typeof req.query.state === 'string' ? req.query.state : undefined;
  // Fallback: if no state provided explicitly, try Authorization bearer or cookie token
  if (!incomingState) {
    try {
      const authHeader = req.headers['authorization'] || req.headers['Authorization'];
      if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        incomingState = authHeader.slice('Bearer '.length).trim();
      }
    } catch (_) {}
  }
  if (!incomingState) {
    try {
      const cookieToken = req.cookies?.accessToken || req.cookies?.token;
      if (typeof cookieToken === 'string' && cookieToken.length > 0) {
        incomingState = cookieToken;
      }
    } catch (_) {}
  }
  // Optional redirect path to return to (relative path only)
  const redirectParam =
    typeof req.query.redirect === 'string' ? req.query.redirect : undefined;
  let stateForAuth = incomingState;
  if (incomingState && redirectParam) {
    try {
      // sanitize redirect to a relative path
      const rel = redirectParam.startsWith('/')
        ? redirectParam
        : '/' + redirectParam;
      const encoded = Buffer.from(rel, 'utf8').toString('base64');
      stateForAuth = `${incomingState}|r=${encoded}`;
    } catch (_) {
      // ignore encoding errors; fallback to plain state
      stateForAuth = incomingState;
    }
  }
  const authURL = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/calendar.events'],
    state: stateForAuth,
  });
  // Debug: ensure URL has client_id and redirect_uri
  try {
    const hasClient = authURL.includes('client_id=');
    const hasRedirect = authURL.includes('redirect_uri=');
    const maskedClient = clientId
      ? `${clientId.slice(0, 6)}...${clientId.slice(-10)}`
      : undefined;
    const redirectSuffix = redirectUri ? redirectUri.slice(-32) : undefined;
    console.log('[Calendar OAuth] Generated auth URL checks:', {
      hasClient,
      hasRedirect,
      clientId: maskedClient,
      redirectSuffix,
    });
  } catch (e) {
    // ignore logging failures
  }
  res.json({ url: authURL });
};

export const handleCallback = async (req, res) => {
  const { clientId, clientSecret, redirectUri } = getCalendarEnv();
  if (!clientId || !clientSecret || !redirectUri) {
    return res
      .status(500)
      .json({ error: 'Google Calendar OAuth not configured' });
  }
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );
  const { code, state } = req.query;
  if (!code) {
    return res.status(400).json({ error: 'Missing OAuth code' });
  }
  // state is preferred, but allow fallback to Authorization/cookie for better reliability
  const headerAuth = req.headers['authorization'] || req.headers['Authorization'];
  const bearerToken =
    typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')
      ? headerAuth.slice('Bearer '.length).trim()
      : undefined;
  const cookieToken = req.cookies?.accessToken || req.cookies?.token;
  const effectiveState = state || bearerToken || cookieToken;
  if (!effectiveState) {
    return res.status(400).json({ error: 'Missing OAuth state or auth token' });
  }
  // Extract optional redirect from state (format: "<jwt>|r=<base64Path>")
  let stateJwt = String(effectiveState);
  let redirectPath;
  const rMarker = '|r=';
  const idx = stateJwt.indexOf(rMarker);
  if (idx > -1) {
    const encoded = stateJwt.substring(idx + rMarker.length);
    stateJwt = stateJwt.substring(0, idx);
    try {
      const decoded = Buffer.from(encoded, 'base64').toString('utf8');
      if (decoded && decoded.startsWith('/')) redirectPath = decoded;
    } catch (_) {
      // ignore decode errors
    }
  }
  let tokens;
  try {
    const tokenResp = await oauth2Client.getToken(code);
    tokens = tokenResp.tokens;
    oauth2Client.setCredentials(tokens);
  } catch (err) {
    console.error(
      '[Calendar OAuth] Token exchange failed:',
      err?.response?.data || err.message
    );
    return res
      .status(500)
      .json({ error: 'Failed to exchange authorization code for tokens' });
  }

  // Identify user from JWT passed in state
  let payload;
  try {
    payload = jwt.verify(stateJwt, process.env.JWT_SECRET);
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired state token' });
  }
  const user = await User.findById(payload._id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Normalize token storage; use atomic update to avoid triggering full validation on unrelated required fields
  const newCreds = {
    access_token: tokens.access_token,
    refresh_token:
      tokens.refresh_token || user?.calendar_credentials?.refresh_token,
    expiry_date: tokens.expiry_date,
  };
  try {
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          calendar_credentials: newCreds,
          calendar_provider: 'google',
          calendar_linked: true,
        },
      },
      { runValidators: false }
    );
  } catch (err) {
    console.error(
      '[Calendar OAuth] Failed to persist calendar credentials:',
      err.message
    );
    return res
      .status(500)
      .json({ error: 'Failed to save calendar credentials' });
  }

  // Redirect back to frontend with success flag
  const front = process.env.FRONTEND_URL || 'http://localhost:3000';
  // Prefer explicit redirect from state; otherwise choose sensible defaults per role
  let targetPath = redirectPath;
  if (!targetPath) {
    try {
      // user is available from earlier lookup
      if (user?.role === 'firm' || user?.role === 'admin') {
        targetPath = '/settings';
      } else {
        targetPath = '/schedule-meeting';
      }
    } catch (_) {
      targetPath = '/schedule-meeting';
    }
  }
  res.redirect(`${front}${targetPath}?calendar=connected`);
};
