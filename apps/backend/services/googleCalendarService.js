import { google } from "googleapis";

function getOAuthClient() {
  return new google.auth.OAuth2(
  process.env.GOOGLE_CALENDAR_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CALENDAR_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_CALENDAR_REDIRECT_URI || process.env.GOOGLE_REDIRECT_URI
  );
}

function setCredentialsFromUser(oauth2Client, user) {
  const creds = user?.calendarCredentials || {};
  const { accessToken, refreshToken, expiryDate } = creds;
  const tokens = {};
  if (accessToken) tokens.access_token = accessToken;
  if (refreshToken) tokens.refresh_token = refreshToken;
  if (expiryDate) tokens.expiry_date = expiryDate;
  oauth2Client.setCredentials(tokens);
}

function getCalendarClientForUser(user) {
  const oauth2Client = getOAuthClient();
  setCredentialsFromUser(oauth2Client, user);
  return google.calendar({ version: "v3", auth: oauth2Client });
}

export async function createCalendarEventForUser(user, resource) {
  const calendar = getCalendarClientForUser(user);
  const res = await calendar.events.insert({
    calendarId: "primary",
    resource,
  });
  return res.data; // contains id, htmlLink, etc.
}

export async function updateCalendarEventForUser(user, eventId, patch) {
  const calendar = getCalendarClientForUser(user);
  const res = await calendar.events.patch({
    calendarId: "primary",
    eventId,
    resource: patch,
  });
  return res.data;
}

export async function deleteCalendarEventForUser(user, eventId) {
  const calendar = getCalendarClientForUser(user);
  await calendar.events.delete({
    calendarId: "primary",
    eventId,
  });
  return true;
}
