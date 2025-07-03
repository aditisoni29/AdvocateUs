import express from "express";
import { generateZoomLink, generateGoogleMeetLink } from "../services/meetingService.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/zoom", verifyJwt, async (req, res) => {
  const { topic, startTime, duration } = req.body;
  const link = await generateZoomLink(topic, startTime, duration);
  res.json({ zoomLink: link });
});

router.post("/google-meet", verifyJwt, async (req, res) => {
  const link = await generateGoogleMeetLink(req.body.eventData, req.user.calendar_credentials);
  res.json({ googleMeetLink: link });
});

export default router;