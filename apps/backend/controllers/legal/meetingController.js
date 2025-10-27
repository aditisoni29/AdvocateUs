// Get all meetings for the current user (lawyer)
export const getMeetings = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : null;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const meetings = await Meeting.find({ createdBy: userId }).sort({ date: -1, time: -1 });
    res.json(meetings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch meetings', details: err.message });
  }
};
import Meeting from '../../models/legal/Meeting.js';

// Create a new meeting
export const createMeeting = async (req, res) => {
  try {
    const { title, date, time, participants, notes, link } = req.body;
    const createdBy = req.user ? req.user._id : null;
    if (!title || !date || !time || !participants) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const meeting = new Meeting({
      title,
      date,
      time,
      participants,
      notes,
      link,
      createdBy,
    });
    await meeting.save();
    res.status(201).json({ message: 'Meeting created successfully', meeting });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create meeting', details: err.message });
  }
};
