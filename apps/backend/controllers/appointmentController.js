import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import tz from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import mongoose from 'mongoose';
import { io } from '../app.js'; // if using Socket.IO
import Appointment from '../models/Appointment.js';
import LawyerAvailability from '../models/legal/LawyerAvailability.js';
import User from '../models/user.js';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  updateCalendarEvent,
} from '../services/googleCalendarService.js';
import { asyncHandler } from '../utils/legal/asyncHandler.js';

// extend dayjs for timezone handling
dayjs.extend(utc);
dayjs.extend(tz);
dayjs.extend(customParseFormat);

// Utility: robustly build a Dayjs in a specific timezone from date and time strings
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
    $or: [{ start_datetime: { $lt: endDt }, end_datetime: { $gt: startDt } }],
  });
  return !conflict;
};

export const getAppointmentById = async (req, res) => {
  const { appointmentId } = req.params;
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    return res.json(appointment);
  } catch (err) {
    console.error('Error fetching appointment by ID:', err);
    return res.status(500).json({ message: 'Failed to fetch appointment' });
  }
};

// export const bookAppointment = async (req, res) => {
//   try {
//     const { lawyer_id, date, slot, type, notes } = req.body;
//     const client_id = req.user?._id;

//     if (!lawyer_id || !date || !slot) {
//       return res.status(400).json({ error: "Lawyer, date and slot are required" });
//     }

//     // Build slotKey
//     let slotKey;
//     if (slot.includes("|")) {
//       // Already in "HH:mm|mode"
//       slotKey = slot;
//     } else {
//       // Combine with type (fallback to "in-person")
//       slotKey = `${slot}|${type || "in-person"}`;
//     }

//     // Split into time and mode
//     const [time, mode] = slotKey.split("|");
//     if (!time || !mode) {
//       return res.status(400).json({ error: "Invalid slot format. Expected 'HH:mm|mode'" });
//     }

//     // Load lawyer
//     const lawyer = await User.findById(lawyer_id);
//     if (!lawyer) {
//       return res.status(404).json({ error: "Lawyer not found" });
//     }

//     // Build datetimes
//     const startDt = makeDateTime(date, time, lawyer.timezone);
//     const endDt = dayjs(startDt).add(30, "minute").toDate();

//     // Validate availability
//     const dayOfWeek = dayjs(startDt).day();
//     const availability = await LawyerAvailability.findOne({ lawyer_id, day_of_week: dayOfWeek });

//     if (!availability || !availability.available_slots.includes(slotKey)) {
//       return res.status(400).json({ error: "Selected time not in available slots" });
//     }

//     // Check if slot is free
//     const free = await isSlotAvailable(lawyer_id, startDt, endDt);
//     if (!free) {
//       return res.status(409).json({ error: "Slot just got booked" });
//     }

//     // Create appointment
//     const appointment = new Appointment({
//       client_id,
//       lawyer_id,
//       start_datetime: startDt,
//       end_datetime: endDt,
//       mode,
//       notes: notes || "",
//       status: "confirmed",
//     });

//     await appointment.save();

//     // Emit real-time update
//     io.to(`lawyer_${lawyer_id}`).emit("slotBooked", {
//       start: startDt.toISOString(),
///       end: endDt.toISOString(),
//     });

//     return res.status(201).json({ appointment });
//   } catch (err) {
//     console.error("Failed to book appointment:", err);
//     return res.status(500).json({ error: "Failed to book appointment" });
//   }
// };

// Removed stray top-level try/catch and code. All booking logic is inside the exported bookAppointment function below.

// Fixed: Exported async function for booking an appointment
// Fixed: Exported async function for booking an appointment
export const bookAppointment = async (req, res) => {
  try {
    console.log('📅 BookAppointment called with body:', req.body);
    const { lawyer_id, client_id, date, time, mode, notes } = req.body;
    // Use client_id from request body since this is an open route
    // const client_id = req.user?._id;

    // Validate required fields
    console.log('🔍 Validating fields:', { 
      lawyer_id: !!lawyer_id, 
      client_id: !!client_id, 
      date: !!date, 
      time: !!time, 
      mode: !!mode,
      values: { lawyer_id, client_id, date, time, mode }
    });
    
    if (!lawyer_id || !client_id || !date || !time || !mode) {
      console.log('❌ Missing required fields:', { lawyer_id, client_id, date, time, mode });
      return res.status(400).json({ error: "Missing required fields: lawyer_id, client_id, date, time, mode" });
    }

    // Load lawyer for timezone and calendar info
    console.log('🔍 Looking up lawyer with ID:', lawyer_id);
    const lawyer = await User.findById(lawyer_id);
    console.log('🔍 Lawyer found:', !!lawyer, lawyer ? lawyer.name : 'N/A');
    if (!lawyer) {
      return res.status(404).json({ error: "Lawyer not found" });
    }

    // Build start and end datetimes
    const effectiveTz = lawyer?.timezone || req.user?.timezone || 'Asia/Kolkata';
    const startDayjs = parseZonedDateTime(date, time, effectiveTz);
    console.log('🕐 Parsed startDayjs:', startDayjs.isValid() ? 'valid' : 'invalid', startDayjs.format());
    
    if (!startDayjs.isValid()) {
      console.log('❌ Invalid date/time format');
      return res.status(400).json({ error: "Invalid date or time format" });
    }
    
    const endDayjs = startDayjs.add(30, 'minute');
    const startDt = startDayjs.toDate();
    const endDt = endDayjs.toDate();
    console.log('[Calendar Sync] Time build:', {
      effectiveTz,
      input: { date, time },
      startLocal: startDayjs.format('YYYY-MM-DD HH:mm:ss'),
      endLocal: endDayjs.format('YYYY-MM-DD HH:mm:ss'),
    });

    // 1. Validate: slot is within lawyer's availability
    const dayOfWeek = dayjs(startDt).day();
    const availability = await LawyerAvailability.findOne({ lawyer_id, day_of_week: dayOfWeek });
    const slotKey = `${time}|${mode}`;
    if (!availability || !availability.available_slots.includes(slotKey)) {
      return res.status(400).json({ error: "Selected time not in available slots" });
    }

    // 2. Check if slot still free
    const free = await isSlotAvailable(lawyer_id, startDt, endDt);
    if (!free) {
      return res.status(409).json({ error: "Slot just got booked" });
    }

    // 3. Create Appointment
    console.log('📅 Creating appointment with data:', {
      client_id,
      lawyer_id,
      start_datetime: startDt,
      end_datetime: endDt,
      mode,
      notes: notes || "",
      status: "confirmed"
    });
    
    const appointment = new Appointment({
      client_id,
      lawyer_id,
      start_datetime: startDt,
      end_datetime: endDt,
      mode,
      notes: notes || '',
      status: 'confirmed',
    });

    // 4. Optional: create calendar event
    try {
      const creatorUser = await User.findById(req.user._id).lean();
      const targetCredentials = (lawyer.calendar_linked && lawyer.calendar_provider === 'google')
        ? lawyer.calendar_credentials
        : (creatorUser?.calendar_linked && creatorUser?.calendar_provider === 'google')
          ? creatorUser.calendar_credentials
          : null;

      if (targetCredentials) {
        const attendees = [creatorUser?.email, lawyer?.contact_email]
          .filter(Boolean)
          .map((e) => ({ email: e }));

        const event = await createCalendarEvent(targetCredentials, {
          summary: `Appointment`,
          description: `Mode: ${mode}\nNotes: ${notes || '—'}`,
          start: {
            dateTime: startDayjs.format('YYYY-MM-DDTHH:mm:ss'),
            timeZone: effectiveTz,
          },
          end: {
            dateTime: endDayjs.format('YYYY-MM-DDTHH:mm:ss'),
            timeZone: effectiveTz,
          },
          attendees,
        });
        appointment.calendar_event_id = event.id;
        console.log('[Calendar Sync] Created Google event:', {
          eventId: event.id,
          start: startDt.toISOString(),
          end: endDt.toISOString(),
        });
      } else {
        console.log(
          '[Calendar Sync] Skipped: Neither lawyer nor current user has a linked Google Calendar'
        );
      }
    } catch (calErr) {
      console.error(
        '[Calendar Sync] Failed to create Google event:',
        calErr?.response?.data || calErr.message
      );
      // Do not block booking on calendar errors
    }

    console.log('💾 Saving appointment...');
    await appointment.save();
    console.log('✅ Appointment saved successfully with ID:', appointment._id);

    // 6. Emit real-time update
    io.to(`lawyer_${lawyer_id}`).emit('slotBooked', {
      start: startDt.toISOString(),
      end: endDt.toISOString(),
    });

    console.log('📤 Returning appointment data with multiple ID formats for frontend compatibility');
    
    // FIXED: Return appointment data in multiple formats for frontend compatibility
    const responseData = {
      success: true,
      message: "Appointment created successfully",
      // Multiple ID formats to ensure frontend can find it
      _id: appointment._id,
      id: appointment._id,
      appointmentId: appointment._id,
      // Full appointment object
      appointment: {
        _id: appointment._id,
        id: appointment._id,
        appointmentId: appointment._id,
        client_id: appointment.client_id,
        lawyer_id: appointment.lawyer_id,
        start_datetime: appointment.start_datetime,
        end_datetime: appointment.end_datetime,
        mode: appointment.mode,
        notes: appointment.notes,
        status: appointment.status,
        calendar_event_id: appointment.calendar_event_id,
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt
      },
      // Additional metadata that might be useful
      data: appointment,
      created: appointment._id
    };

    console.log('📤 Final response data:', responseData);
    
    return res.status(201).json(responseData);
  } catch (err) {
    console.error("Failed to book appointment:", err);
    return res.status(500).json({ error: "Failed to book appointment" });
  }
};

export const getAppointmentsForLawyer = async (req, res) => {
  const lawyer_id = req.user._id || req.user.id;
  try {
    const appts = await Appointment.find({
      lawyer_id: mongoose.Types.ObjectId(lawyer_id),
    }).sort({ start_datetime: 1 });
    return res.json({ appointments: appts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not fetch appointments' });
  }
};
export const getAppointmentsForClient = asyncHandler(async (req, res) => {
  const clientId = req.user._id;

  const appointments = await Appointment.find({ client_id: clientId })
    .populate('lawyer_id', 'name email')
    .sort({ start_datetime: 1 });

  res.status(200).json({
    success: true,
    appointments,
  });
});

// <<<<<<< feature-navbar-billing_siddhant
// =======
// export const getAppointmentsForClient = async (req, res) => {
//   const client_id = req.user._id; // _id is correct, since req.user is a Mongoose object
// ;
//   try {
//     const appts = await Appointment.find({ client_id }).sort({ start_datetime: 1 });
//     return res.json({ appointments: appts });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Could not fetch appointments" });
//   }
// };
// >>>>>>> main

export const updateAppointmentStatus = async (req, res) => {
  const { appointmentId } = req.params;
  const { status, newDate, newTime } = req.body;
  const userId = req.user.userId;

  try {
    const appt = await Appointment.findById(appointmentId);
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });

    // Authorization
    if (
      ![appt.client_id.toString(), appt.lawyer_id.toString()].includes(
        userId
      ) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ error: 'Not allowed to modify' });
    }

    // Cancel
    if (status === 'cancelled') {
      if (appt.calendar_event_id) {
        await deleteCalendarEvent(
          appt.calendar_event_id,
          req.user.calendar_credentials
        );
      }
      appt.status = 'cancelled';
      await appt.save();

      io.to(`lawyer_${appt.lawyer_id}`).emit('slotFreed', {
        start: appt.start_datetime.toISOString(),
        end: appt.end_datetime.toISOString(),
      });

      // Notifications omitted for brevity
      return res.json({ success: true });
    }

    // Reschedule
    if (status === 'rescheduled' && newDate && newTime) {
      const lawyer = await User.findById(appt.lawyer_id);
      const effectiveTz =
        lawyer?.timezone || req.user?.timezone || 'Asia/Kolkata';
      const newStartJ = parseZonedDateTime(newDate, newTime, effectiveTz);
      const newEndJ = newStartJ.add(30, 'minute');
      const newStart = newStartJ.toDate();
      const newEnd = newEndJ.toDate();

      // Check availability
      const free = await isSlotAvailable(appt.lawyer_id, newStart, newEnd);
      if (!free)
        return res.status(409).json({ error: 'New slot already booked' });

      // Update calendar
      if (appt.calendar_event_id && lawyer.calendar_provider === 'google') {
        await updateCalendarEvent(
          appt.calendar_event_id,
          {
            start: {
              dateTime: newStartJ.format('YYYY-MM-DDTHH:mm:ss'),
              timeZone: effectiveTz,
            },
            end: {
              dateTime: newEndJ.format('YYYY-MM-DDTHH:mm:ss'),
              timeZone: effectiveTz,
            },
          },
          lawyer.calendar_credentials
        );
      }

      // Emit frees and booked
      io.to(`lawyer_${appt.lawyer_id}`).emit('slotFreed', {
        start: appt.start_datetime.toISOString(),
        end: appt.end_datetime.toISOString(),
      });
      io.to(`lawyer_${appt.lawyer_id}`).emit('slotBooked', {
        start: newStart.toISOString(),
        end: newEnd.toISOString(),
      });

      // Save changes
      appt.start_datetime = newStart;
      appt.end_datetime = newEnd;
      appt.status = 'confirmed';
      await appt.save();

      return res.json({ appointment: appt });
    }

    return res.status(400).json({ error: 'Invalid status or missing fields' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update appointment' });
  }
};

export const getPendingAppointments = async (req, res) => {
  try {
    const lawyerId = req.user._id;

    const appointments = await Appointment.find({
      lawyer_id: lawyerId,
      status: 'pending',
    }).populate('client_id', 'name email phone');

    const formatted = appointments.map((app) => ({
      _id: app._id,
      clientName: app.client_id.name,
      clientEmail: app.client_id.email,
      clientPhone: app.client_id.phone || '',
      requestedDateTime: app.start_datetime,
      message: app.notes || '',
      createdAt: app.createdAt,
    }));

    res.status(200).json(formatted);
  } catch (err) {
    console.error('Error fetching pending appointments:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const acceptAppointment = async (req, res) => {
  try {
    const lawyerId = req.user._id;
    const appointment = await Appointment.findById(req.params.id);

    if (
      !appointment ||
      appointment.lawyer_id.toString() !== lawyerId.toString()
    ) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    appointment.status = 'accepted';
    await appointment.save();

    return res.status(200).json({ message: 'Appointment accepted' });
  } catch (err) {
    console.error('Error accepting appointment:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const declineAppointment = async (req, res) => {
  try {
    const lawyerId = req.user._id;
    const appointment = await Appointment.findById(req.params.id);

    if (
      !appointment ||
      appointment.lawyer_id.toString() !== lawyerId.toString()
    ) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    appointment.status = 'declined';
    await appointment.save();

    return res.status(200).json({ message: 'Appointment declined' });
  } catch (err) {
    console.error('Error declining appointment:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Add this function to your existing appointmentController.js
export const getAppointmentByIdForPayment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    if (!appointmentId) {
      return res.status(400).json({ msg: "Appointment ID is required" });
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('lawyer_id', 'firstName lastName name email phone firmName')
      .populate('client_id', 'firstName lastName name email phone')
      .lean();

    if (!appointment) {
      return res.status(404).json({ msg: "Appointment not found" });
    }

    const transformedAppointment = {
      _id: appointment._id,
      appointmentId: appointment._id,
      lawyerId: appointment.lawyer_id?._id,
      clientId: appointment.client_id?._id,
      lawyer: {
        _id: appointment.lawyer_id?._id,
        name: appointment.lawyer_id?.name || 
              `${appointment.lawyer_id?.firstName || ''} ${appointment.lawyer_id?.lastName || ''}`.trim(),
        firstName: appointment.lawyer_id?.firstName,
        lastName: appointment.lawyer_id?.lastName,
        email: appointment.lawyer_id?.email,
        phone: appointment.lawyer_id?.phone,
        firmName: appointment.lawyer_id?.firmName
      },
      client: {
        _id: appointment.client_id?._id,
        name: appointment.client_id?.name || 
              `${appointment.client_id?.firstName || ''} ${appointment.client_id?.lastName || ''}`.trim(),
        firstName: appointment.client_id?.firstName,
        lastName: appointment.client_id?.lastName,
        email: appointment.client_id?.email,
        phone: appointment.client_id?.phone,
        mobile: appointment.client_id?.phone
      },
      date: appointment.start_datetime,
      time: appointment.start_datetime ? 
            new Date(appointment.start_datetime).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit', 
              hour12: true 
            }) : null,
      status: appointment.status,
      mode: appointment.mode,
      preferredMode: appointment.mode,
      caseType: 'General',
      description: appointment.notes || '',
      notes: appointment.notes,
      meetingLink: appointment.meeting_link,
      fee: 180,
      amount: 180,
      paid: appointment.paid || false,
      paymentDetails: appointment.paymentDetails,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt
    };

    res.json(transformedAppointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ msg: "Error fetching appointment details" });
  }
};
