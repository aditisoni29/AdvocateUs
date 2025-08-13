// src/routes/calendarRoutes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt
} from '../middlewares/auth/auth.middleware.js';
import CalendarEvent from '../models/client/CalendarEvent.js';

const router = express.Router();

// 1) All calendar routes require a valid JWT
router.use(verifyJwt);

/**
 * GET /api/calendar/events
 * • Clients, Lawyers & Admins see their own events
 */
router.get(
  '/events',
  requireRoles('client','lawyer','admin','employee'),
  async (req, res) => {
    try {
      const filter = req.user.role === 'admin'
        ? {}
        : { user_id: req.user._id };
      const events = await CalendarEvent.find(filter).sort({ date: 1 });
      return res.json(events);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch events' });
    }
  }
);

/**
 * GET /api/calendar/events/all
 * • Only Lawyers & Admins get a global view
 */
router.get(
  '/events/all',
  requireRoles('lawyer','admin','employee'),
  async (req, res) => {
    try {
      const events = await CalendarEvent.find().sort({ date: 1 });
      return res.json(events);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch all events' });
    }
  }
);

/**
 * POST /api/calendar/events
 * • Clients, Lawyers & Admins can create their own events
 */
router.post(
  '/events',
  requireRoles('lawyer','attorney','admin','firm','employee'),
  async (req, res) => {
    try {
      const { event_id, title, date, type, location, description, startTime, endTime } = req.body;
      const event = new CalendarEvent({
        event_id,
        title,
        date,
        type,
        location,
        description,
        startTime,
        endTime,
        user_id: req.user._id
      });
      await event.save();
      return res.status(201).json(event);
    } catch (err) {
      console.error('Error creating event:', err);
      return res.status(500).json({ error: 'Failed to create event' });
    }
  }
);

/**
 * PUT /api/calendar/events/:event_id
 * • Owners (Clients/Lawyers) and Admins only
 */
router.put(
  '/events/:event_id',
  requireRoles('lawyer','attorney','admin','firm','employee'),
  async (req, res) => {
    try {
      const { event_id } = req.params;
      const event = await CalendarEvent.findOne({ event_id });
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      // enforce ownership for non-admins
      if (req.user.role !== 'admin' && !event.user_id.equals(req.user._id)) {
        return res.status(403).json({ error: 'Forbidden: cannot edit this event' });
      }
      Object.assign(event, req.body);
      await event.save();
      return res.json(event);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update event' });
    }
  }
);

/**
 * DELETE /api/calendar/events/:event_id
 * • Owners (Clients/Lawyers) and Admins only
 */
router.delete(
  '/events/:event_id',
  requireRoles('lawyer','attorney','admin','firm','employee'),
  async (req, res) => {
    try {
      const { event_id } = req.params;
      const event = await CalendarEvent.findOne({ event_id });
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      if (req.user.role !== 'admin' && !event.user_id.equals(req.user._id)) {
        return res.status(403).json({ error: 'Forbidden: cannot delete this event' });
      }
      await event.remove();
      return res.json({ message: 'Event deleted' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete event' });
    }
  }
);

export default router;