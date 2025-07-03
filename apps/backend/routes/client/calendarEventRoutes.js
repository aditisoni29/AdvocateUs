import express from 'express';
import authenticateToken from '../middleware/authenticateToken.js';
import CalendarEvent from '../models/CalendarEvent.js';

const router = express.Router();

// Get all events for the authenticated user
router.get('/events', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const events = await CalendarEvent.find({ user_id: userId });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get ALL events/tasks (no user filter)
router.get('/events/all', authenticateToken, async (req, res) => {
  try {
    const events = await CalendarEvent.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch all events' });
  }
});

// Add a new event
router.post('/events', authenticateToken, async (req, res) => {
  try {
    const { event_id, title, date, type, location } = req.body;
    const user_id = req.user.id;
    const event = new CalendarEvent({ event_id, title, date, user_id, type, location });
    await event.save();
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update an event
router.put('/events/:event_id', authenticateToken, async (req, res) => {
  try {
    const { event_id } = req.params;
    const update = req.body;
    const event = await CalendarEvent.findOneAndUpdate({ event_id }, update, { new: true });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete an event
router.delete('/events/:event_id', authenticateToken, async (req, res) => {
  try {
    const { event_id } = req.params;
    const event = await CalendarEvent.findOneAndDelete({ event_id });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

export default router; 