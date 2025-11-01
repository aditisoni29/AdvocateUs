// src/controllers/availabilityController.js
import dayjs from 'dayjs';
import tz from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import Appointment from '../../models/Appointment.js';
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';

dayjs.extend(utc);
dayjs.extend(tz);

// Helper: build JS Date from date string, time string, and timezone
const makeDateTime = (dateISO, timeStr, timeZone) =>
  dayjs.tz(`${dateISO}T${timeStr}`, timeZone).toDate();

/**
 * GET /availability/:lawyerId?date=YYYY-MM-DD
 * Returns: { slots: [ { start: "HH:mm", end: "HH:mm", mode: "video" }, … ] }
 */
export const getAvailability = async (req, res) => {
  const { lawyerId } = req.params;
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ message: 'Missing ?date=YYYY-MM-DD' });
  }
  // Validate lawyerId is a valid ObjectId to avoid cast exception
  const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(String(lawyerId));
  if (!isValidObjectId) {
    return res.status(400).json({ message: 'Invalid lawyerId' });
  }

  try {
    // 1) Load availability template for that weekday
    const dayOfWeek = dayjs(date).day(); // 0=Sunday…6=Saturday
    const availDoc = await LawyerAvailability.findOne({
      lawyer_id: lawyerId,
      day_of_week: dayOfWeek,
    });
    if (!availDoc) {
      return res.json({ slots: [] });
    }

    // 2) Fetch existing appointments that overlap that date
    const dayStart = new Date(`${date}T00:00:00Z`);
    const dayEnd = new Date(`${date}T23:59:59Z`);
    const busy = await Appointment.find({
      lawyer_id: lawyerId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { start_datetime: { $lt: dayEnd }, end_datetime: { $gt: dayStart } },
      ],
    }).select('start_datetime end_datetime mode');

    // 3) Build free slots by subtracting busy from template
    const freeSlots = availDoc.available_slots
      .map((slotStr) => {
        // Parse slot format: "10:00-11:00|video" or "10:00|video" or "10:00"
        const parts = slotStr.split('|');
        const timeRange = parts[0];
        const effectiveMode = parts[1] || 'in-person';

        let startTime, endTime;
        
        // Check if it's a time range (10:00-11:00) or single time (10:00)
        if (timeRange.includes('-')) {
          const [s, e] = timeRange.split('-');
          startTime = s;
          endTime = e;
        } else {
          // Single time point - assume 30min duration
          startTime = timeRange;
          const startDate = makeDateTime(date, startTime, availDoc.timezone || 'UTC');
          endTime = dayjs(startDate).add(30, 'minute').format('HH:mm');
        }

        const start = makeDateTime(date, startTime, availDoc.timezone || 'UTC');
        const end = makeDateTime(date, endTime, availDoc.timezone || 'UTC');

        // Check overlap
        const isBusy = busy.some(
          (appt) => appt.start_datetime < end && appt.end_datetime > start
        );
        
        return isBusy
          ? null
          : {
              start: startTime,
              end: endTime,
              mode: effectiveMode,
            };
      })
      .filter(Boolean);

    return res.json({ slots: freeSlots });
  } catch (err) {
    console.error('getAvailability error:', err);
    return res.status(500).json({ message: 'Failed to load availability' });
  }
};

export const setAvailability = async (req, res) => {
  const { lawyer_id, day_of_week, available_slots, timezone } = req.body;
  // Upsert so you can call multiple times:
  const doc = await LawyerAvailability.findOneAndUpdate(
    { lawyer_id, day_of_week },
    { available_slots, timezone, lawyer_id },
    { upsert: true, new: true }
  );
  res.json({ success: true, availability: doc });
};

/**
 * GET /availability/weekly/:lawyerId
 * Returns: Array of all 7 days availability template
 */
export const getWeeklyAvailability = async (req, res) => {
  const { lawyerId } = req.params;
  
  try {
    const availDocs = await LawyerAvailability.find({
      lawyer_id: lawyerId,
    }).sort({ day_of_week: 1 });
    
    return res.json(availDocs);
  } catch (err) {
    console.error('getWeeklyAvailability error:', err);
    return res.status(500).json({ message: 'Failed to load weekly availability' });
  }
};
