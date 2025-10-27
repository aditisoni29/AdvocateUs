// src/routes/meeting.routes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import { generateGoogleMeetLink } from '../../services/legal/googleMeetService.js';

import { createZoomMeeting } from '../../services/legal/zoomService.js';

import { createMeeting, getMeetings } from '../../controllers/legal/meetingController.js';

const router = express.Router();

// Protect all meeting routes: only lawyers, employees, and admins
router.use(verifyJwt, requireRoles('lawyer', 'employee', 'admin'));

// POST /api/v1/meeting/ (generic meeting creation)
router.post('/', createMeeting);

// GET /api/v1/meeting/ (fetch all meetings for current user)
router.get('/', getMeetings);

// POST /api/v1/meeting/zoom
router.post('/zoom', async (req, res) => {
  const { topic, startTime } = req.body;
  try {
    const meeting = await createZoomMeeting({ topic, start_time: startTime });
    res.json({ zoomLink: meeting.join_url, meeting });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate Zoom link' });
  }
});

// POST /api/v1/meeting/google-meet
router.post('/google-meet', async (req, res) => {
  try {
    const link = await generateGoogleMeetLink(
      req.body.eventData,
      req.user.calendar_credentials
    );
    res.json({ googleMeetLink: link });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate Google Meet link' });
  }
});

export default router;
