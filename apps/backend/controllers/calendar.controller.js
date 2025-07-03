import { google } from "googleapis";

export const generateAuthURL = async (req, res) => {
  const oauth2Client = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI);
  const authURL = oauth2Client.generateAuthUrl({ access_type: "offline", scope: ["https://www.googleapis.com/auth/calendar.events"] });

  res.json({ url: authURL });
};

export const handleCallback = async (req, res) => {
  const oauth2Client = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI);
  const { code } = req.query;
  
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  
  // Save credentials to the user's profile
  const user = req.user; // Assuming user is authenticated
  user.calendar_credentials = tokens;
  await user.save();

  res.json({ message: "Google Calendar connected successfully!" });
};