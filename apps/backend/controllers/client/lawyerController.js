// controllers/client/lawyerController.js
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import tz from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';
import Appointment from '../../models/Appointment.js';
import User from '../../models/user.js';
import { sendEmail } from '../../services/emailService.js';
import {
  appointmentBookedToClient,
  appointmentBookedToLawyer,
} from '../../utils/emailTemplates.js';

// Extend dayjs for timezone handling
dayjs.extend(utc);
dayjs.extend(tz);
dayjs.extend(customParseFormat);

// Utility: build a Dayjs in a specific timezone from date and time strings
const parseZonedDateTime = (dateISO, timeStr, timeZone) => {
  const tz = timeZone || 'Asia/Kolkata';
  const trimmed = (timeStr || '').toString().trim();
  const candidates = [
    'H:mm',
    'HH:mm',
    'H:mm:ss',
    'HH:mm:ss',
    'h:mm A',
    'hh:mm A',
    'h:mmA',
    'hh:mmA',
  ];
  for (const fmt of candidates) {
    const dj = dayjs.tz(`${dateISO} ${trimmed}`, `YYYY-MM-DD ${fmt}`, tz, true);
    if (dj.isValid()) return dj;
  }
  // Fallback: try plain combine assuming HH:mm
  const fallback = dayjs.tz(`${dateISO}T${trimmed}`, tz);
  return fallback.isValid()
    ? fallback
    : dayjs.tz(dateISO, tz).hour(9).minute(0).second(0); // default 09:00
};

// Helper: check if a slot is still free (no overlap)
const isSlotAvailable = async (lawyerId, startDt, endDt) => {
  const conflict = await Appointment.findOne({
    lawyer_id: lawyerId,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      {
        start_datetime: { $lt: endDt },
        end_datetime: { $gt: startDt },
      },
    ],
  });
  return !conflict;
};

// ✅ Book Appointment - Fixed to use correct schema
export async function bookAppointment(req, res) {
  try {
    // Accept camelCase & snake_case from frontend
    const lawyerId = req.body.lawyerId || req.body.lawyer_id;
    const clientId = req.user?._id || req.body.clientId;
    const date = req.body.date; // YYYY-MM-DD
    const time = req.body.time || req.body.slot; // "10:00" or "HH:mm"
    const modeInput = req.body.mode || req.body.type; // "in-person", "video", "call"
    const original = req.body.original; // optional "HH:mm|mode"
    const notes = req.body.notes || '';

    // Validation
    if (!lawyerId || !date || !clientId) {
      return res.status(400).json({ message: 'Missing required fields: lawyerId, date, and clientId are required' });
    }

    if (!original && (!time || !modeInput)) {
      return res.status(400).json({ message: 'Missing time or mode. Provide either (time + mode) or original slot format' });
    }

    // Load lawyer for timezone and validation
    const lawyer = await User.findById(lawyerId);
    if (!lawyer) {
      return res.status(404).json({ message: 'Lawyer not found' });
    }

    // Normalize mode
    const normalizeMode = (m) => {
      if (!m) return 'in-person';
      const lower = m.toLowerCase();
      if (lower === 'inperson' || lower === 'in-person') return 'in-person';
      if (lower === 'video' || lower === 'videocall') return 'video';
      if (lower === 'call' || lower === 'phone') return 'call';
      return m;
    };

    // Parse slot
    let slotTime, slotMode;
    if (original && original.includes('|')) {
      [slotTime, slotMode] = original.split('|');
      slotMode = normalizeMode(slotMode);
    } else {
      slotTime = time;
      slotMode = normalizeMode(modeInput);
    }

    // Build start and end datetimes
    const effectiveTz = lawyer?.timezone || req.user?.timezone || 'Asia/Kolkata';
    const startDayjs = parseZonedDateTime(date, slotTime, effectiveTz);
    const endDayjs = startDayjs.add(30, 'minute');
    const startDt = startDayjs.toDate();
    const endDt = endDayjs.toDate();

    // Validate: slot is within lawyer's availability
    const dayOfWeek = dayjs(startDt).day(); // 0=Sunday, 6=Saturday
    const availability = await LawyerAvailability.findOne({
      lawyer_id: lawyerId,
      day_of_week: dayOfWeek,
    });

    if (!availability || !Array.isArray(availability.available_slots)) {
      return res.status(404).json({ message: 'No availability found for this date' });
    }

    const slotKey = `${slotTime}|${slotMode}`;
    if (!availability.available_slots.includes(slotKey)) {
      return res.status(400).json({ message: 'Selected slot not available' });
    }

    // Check if slot is still free (prevent double booking)
    const free = await isSlotAvailable(lawyerId, startDt, endDt);
    if (!free) {
      return res.status(409).json({ message: 'Slot already booked or conflicts with existing appointment' });
    }

    // Create appointment using correct schema
    const newAppointment = new Appointment({
      client_id: clientId,
      lawyer_id: lawyerId,
      start_datetime: startDt,
      end_datetime: endDt,
      mode: slotMode,
      notes: notes || '',
      status: 'confirmed', // Changed from 'pending' to 'confirmed' for direct bookings
    });

    await newAppointment.save();

    // Emit real-time socket notification to lawyer
    try {
      if (req.io) {
        req.io.to(`lawyer_${lawyerId}`).emit('slotBooked', {
          start: startDt.toISOString(),
          end: endDt.toISOString(),
          appointmentId: newAppointment._id,
        });
        console.log('✅ Socket notification sent to lawyer room');
      }
    } catch (socketErr) {
      console.warn('Failed to emit socket notification:', socketErr);
    }

    // Send email notifications
    try {
      // Get client details
      const client = await User.findById(clientId).select('email firstName lastName name');
      
      // Build names
      let clientName = 'Client';
      if (client) {
        const f = (client.firstName || '').trim();
        const l = (client.lastName || '').trim();
        if (f || l) clientName = `${f} ${l}`.trim();
        else if (client.name?.trim()) clientName = client.name.trim();
        else if (client.email) clientName = client.email;
      }

      let lawyerName = 'Lawyer';
      const f = (lawyer.firstName || '').trim();
      const l = (lawyer.lastName || '').trim();
      if (f || l) lawyerName = `${f} ${l}`.trim();
      else if (lawyer.name?.trim()) lawyerName = lawyer.name.trim();
      else if (lawyer.email) lawyerName = lawyer.email;

      // Format time for email
      const formattedTime = startDayjs.format('h:mm A');
      const formattedDate = startDayjs.format('MMMM D, YYYY');

      // Email to client
      if (client?.email) {
        const clientEmailHtml = appointmentBookedToClient(
          lawyerName,
          startDt,
          formattedTime,
          slotMode,
          notes,
          newAppointment.meeting_link || null
        );
        await sendEmail(
          client.email,
          'Appointment Confirmed - AdvocateUs',
          clientEmailHtml
        );
        console.log('✅ Appointment confirmation email sent to client:', client.email);
      }

      // Email to lawyer
      if (lawyer?.email) {
        const lawyerEmailHtml = appointmentBookedToLawyer(
          clientName,
          client?.email || 'N/A',
          startDt,
          formattedTime,
          slotMode,
          notes
        );
        await sendEmail(
          lawyer.email,
          'New Appointment Booked - AdvocateUs',
          lawyerEmailHtml
        );
        console.log('✅ Appointment notification email sent to lawyer:', lawyer.email);
      }
    } catch (emailErr) {
      console.error('❌ Error sending appointment emails:', emailErr);
      // Don't fail the booking if email fails
    }

    return res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: newAppointment,
    });
  } catch (err) {
    console.error('Error booking appointment:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}
// ✅ Fetch Lawyer Availability
export async function getLawyerAvailability(req, res) {
  try {
    const { lawyerId } = req.params;
    const { date } = req.query;

    if (!lawyerId || !date) {
      return res.status(400).json({ message: 'Missing lawyerId or date' });
    }

    // find availability for that lawyer + date
    const availability = await LawyerAvailability.findOne({ lawyerId, date });

    if (!availability) {
      return res.status(200).json({ slots: [] }); // return empty instead of error
    }

    return res.status(200).json({ slots: availability.slots });
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}
