// src/routes/calendarRoutes.js
import express from 'express';
import {
  requireRoles,
  verifyJwt
} from '../middlewares/auth/auth.middleware.js';
import CalendarEvent from '../models/client/CalendarEvent.js';
import User from '../models/user.js';
import { createCalendarEvent, updateCalendarEvent as gUpdateEvent, deleteCalendarEvent as gDeleteEvent } from '../services/googleCalendarService.js';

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
  requireRoles('client','lawyer','attorney','admin','firm','employee'),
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

      // If user linked Google Calendar, also push to Google
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][CREATE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh
        });
        if (linked && provider === 'google' && (hasAccess || hasRefresh)) {
          // Build Google event resource
          const tz = user.timezone || 'Asia/Kolkata';
          const startObj = startTime
            ? { dateTime: new Date(startTime).toISOString(), timeZone: tz }
            : { date: new Date(date).toISOString().slice(0,10) };
          let endObj;
          if (endTime) {
            endObj = { dateTime: new Date(endTime).toISOString(), timeZone: tz };
          } else if (startTime) {
            const startDt = new Date(startTime);
            const endDt = new Date(startDt.getTime() + 30 * 60000);
            endObj = { dateTime: endDt.toISOString(), timeZone: tz };
          } else {
            // all-day: end is next day
            const d = new Date(date);
            const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
            endObj = { date: next.toISOString().slice(0,10) };
          }
          const resource = {
            summary: title,
            description,
            location: location || undefined,
            start: startObj,
            end: endObj,
          };
          console.log('[Calendar Sync][CREATE] Inserting Google event with resource:', {
            summary: resource.summary,
            hasDescription: !!resource.description,
            location: resource.location,
            start: resource.start,
            end: resource.end
          });
          const gEvent = await createCalendarEvent(user.calendar_credentials, resource);
          if (gEvent?.id) {
            event.google_event_id = gEvent.id;
            await event.save();
            console.log('[Calendar Sync][CREATE] Google event created:', gEvent.id);
          } else {
            console.warn('[Calendar Sync][CREATE] No Google event id returned');
          }
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn('[Calendar Sync][CREATE] Failed to create Google event:', details);
      }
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
  requireRoles('client','lawyer','attorney','admin','firm','employee'),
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

      // If linked to Google, try to update remote event
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][UPDATE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh,
          hasGoogleId: !!event.google_event_id
        });
        if (linked && provider === 'google' && (hasAccess || hasRefresh) && event.google_event_id) {
          const tz = user.timezone || 'Asia/Kolkata';
          const startObj = event.startTime
            ? { dateTime: new Date(event.startTime).toISOString(), timeZone: tz }
            : { date: new Date(event.date).toISOString().slice(0,10) };
          let endObj;
          if (event.endTime) {
            endObj = { dateTime: new Date(event.endTime).toISOString(), timeZone: tz };
          } else if (event.startTime) {
            const startDt = new Date(event.startTime);
            const endDt = new Date(startDt.getTime() + 30 * 60000);
            endObj = { dateTime: endDt.toISOString(), timeZone: tz };
          } else {
            const d = new Date(event.date);
            const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
            endObj = { date: next.toISOString().slice(0,10) };
          }
          const patch = {
            summary: event.title,
            description: event.description,
            location: event.location || undefined,
            start: startObj,
            end: endObj,
          };
          console.log('[Calendar Sync][UPDATE] Patching Google event:', event.google_event_id, {
            summary: patch.summary,
            hasDescription: !!patch.description,
            location: patch.location,
            start: patch.start,
            end: patch.end
          });
          await gUpdateEvent(event.google_event_id, patch, user.calendar_credentials);
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn('[Calendar Sync][UPDATE] Failed to update Google event:', details);
      }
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
  requireRoles('client','lawyer','attorney','admin','firm','employee'),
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
      // Attempt Google delete first if linked and event has a google_event_id
      try {
        const user = await User.findById(req.user._id).lean();
        const linked = !!user?.calendar_linked;
        const provider = user?.calendar_provider;
        const creds = user?.calendar_credentials || {};
        const hasAccess = !!creds.access_token;
        const hasRefresh = !!creds.refresh_token;
        console.log('[Calendar Sync][DELETE] user:', String(req.user._id), {
          linked,
          provider,
          hasAccess,
          hasRefresh,
          hasGoogleId: !!event.google_event_id
        });
        if (linked && provider === 'google' && (hasAccess || hasRefresh) && event.google_event_id) {
          console.log('[Calendar Sync][DELETE] Deleting Google event:', event.google_event_id);
          await gDeleteEvent(event.google_event_id, user.calendar_credentials);
        }
      } catch (e) {
        const details = e?.response?.data || e?.errors || e?.message;
        console.warn('[Calendar Sync][DELETE] Failed to delete Google event:', details);
      }
      await event.remove();
      return res.json({ message: 'Event deleted' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete event' });
    }
  }
);

export default router;