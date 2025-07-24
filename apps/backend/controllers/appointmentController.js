import dayjs from 'dayjs';
import tz from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import mongoose from 'mongoose';
import { io } from "../app.js"; // if using Socket.IO
import Appointment from "../models/Appointment.js";
import LawyerAvailability from "../models/legal/LawyerAvailability.js";
import User from "../models/user.js";
import { sendEmail } from "../services/emailService.js";
import { sendWhatsAppMessage } from "../services/twilioService.js";
import { asyncHandler } from '../utils/legal/asyncHandler.js';


// extend dayjs for timezone handling
dayjs.extend(utc);
dayjs.extend(tz);

// Utility: build JS Date from date string, time string, and timezone
const makeDateTime = (dateISO, timeStr, timeZone) => {
  return dayjs.tz(`${dateISO}T${timeStr}`, timeZone).toDate();
};

// Helper: check if a slot is still free (no overlap)
const isSlotAvailable = async (lawyerId, startDt, endDt) => {
  const conflict = await Appointment.findOne({
    lawyer_id: lawyerId,
    status: { $in: ["pending", "confirmed"] },
    $or: [
      { start_datetime: { $lt: endDt }, end_datetime: { $gt: startDt } }
    ]
  });
  return !conflict;
};

export const getAppointmentById = async (req, res) => {
  const { appointmentId } = req.params;
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    return res.json(appointment);
  } catch (err) {
    console.error("Error fetching appointment by ID:", err);
    return res.status(500).json({ message: "Failed to fetch appointment" });
  }
};

export const bookAppointment = async (req, res) => {
  const { lawyer_id, date, time, mode, notes } = req.body;
 const client_id = req.user._id;


  try {
    // Load lawyer for timezone and calendar info
    const lawyer = await User.findById(lawyer_id);
    if (!lawyer) {
      return res.status(404).json({ error: "Lawyer not found" });
    }

    // Build start and end datetimes
    const startDt = makeDateTime(date, time, lawyer.timezone);
    const endDt = dayjs(startDt).add(30, 'minute').toDate();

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
    const appointment = new Appointment({
      client_id,
      lawyer_id,
      start_datetime: startDt,
      end_datetime: endDt,
      mode,
      notes: notes || "",
      status: "confirmed"
    });

    // 4. Optional: create calendar event
    if (lawyer.calendar_linked && lawyer.calendar_provider === "google") {
      const event = await createCalendarEvent(
        lawyer.calendar_credentials,
        {
          summary: `Appointment w/ ${req.user.name}`,
          description: `Mode: ${mode}\nNotes: ${notes || '—'}`,
          start: { dateTime: startDt.toISOString(), timeZone: lawyer.timezone },
          end: { dateTime: endDt.toISOString(), timeZone: lawyer.timezone },
          attendees: [{ email: req.user.email }, { email: lawyer.contact_email }],
        }
      );
      appointment.calendar_event_id = event.id;
    }

    await appointment.save();

    // 5. Notify client & lawyer
    // const client = await User.findById(client_id);
    // sendEmail(client.contact_email, "Appointment Confirmed", `
    //   Hi ${client.name},
    //   Your appointment with ${lawyer.name} on ${date} at ${time} is confirmed.
    //   Mode: ${mode}.
    // `);
    // sendEmail(lawyer.contact_email, "New Appointment Booked", `
    //   You have a new appointment with ${client.name} on ${date} at ${time}.
    // `);

    // if (client.contact_phone) {
    //   sendWhatsAppMessage(client.contact_phone,
    //     `Your appointment w/ ${lawyer.name} is confirmed for ${date} ${time}.`
    //   );
    // }
    // if (lawyer.contact_phone) {
    //   sendWhatsAppMessage(lawyer.contact_phone,
    //     `New appointment w/ ${client.name} on ${date} ${time}.`
    //   );
    // }

    // 6. Emit real-time update
    io.to(`lawyer_${lawyer_id}`).emit("slotBooked", {
      start: startDt.toISOString(),
      end: endDt.toISOString()
    });

    return res.status(201).json({ appointment });
  } catch (err) {
    console.error("Failed to book appointment:", err);
    return res.status(500).json({ error: "Failed to book appointment" });
  }
};

export const getAppointmentsForLawyer = async (req, res) => {
  const lawyer_id = req.user._id || req.user.id;
  try {
    const appts = await Appointment.find({ lawyer_id: mongoose.Types.ObjectId(lawyer_id) }).sort({ start_datetime: 1 });
    return res.json({ appointments: appts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not fetch appointments" });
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
    if (!appt) return res.status(404).json({ error: "Appointment not found" });

    // Authorization
    if (![appt.client_id.toString(), appt.lawyer_id.toString()].includes(userId) && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not allowed to modify" });
    }

    // Cancel
    if (status === "cancelled") {
      if (appt.calendar_event_id) {
        await deleteCalendarEvent(appt.calendar_event_id, req.user.calendar_credentials);
      }
      appt.status = "cancelled";
      await appt.save();

      io.to(`lawyer_${appt.lawyer_id}`).emit("slotFreed", {
        start: appt.start_datetime.toISOString(),
        end: appt.end_datetime.toISOString()
      });

      // Notifications omitted for brevity
      return res.json({ success: true });
    }

    // Reschedule
    if (status === "rescheduled" && newDate && newTime) {
      const lawyer = await User.findById(appt.lawyer_id);
      const newStart = makeDateTime(newDate, newTime, lawyer.timezone);
      const newEnd = dayjs(newStart).add(30, 'minute').toDate();

      // Check availability
      const free = await isSlotAvailable(appt.lawyer_id, newStart, newEnd);
      if (!free) return res.status(409).json({ error: "New slot already booked" });

      // Update calendar
      if (appt.calendar_event_id && lawyer.calendar_provider === "google") {
        await updateCalendarEvent(
          appt.calendar_event_id,
          {
            start: { dateTime: newStart.toISOString(), timeZone: lawyer.timezone },
            end: { dateTime: newEnd.toISOString(), timeZone: lawyer.timezone }
          },
          lawyer.calendar_credentials
        );
      }

      // Emit frees and booked
      io.to(`lawyer_${appt.lawyer_id}`).emit("slotFreed", {
        start: appt.start_datetime.toISOString(),
        end: appt.end_datetime.toISOString()
      });
      io.to(`lawyer_${appt.lawyer_id}`).emit("slotBooked", {
        start: newStart.toISOString(),
        end: newEnd.toISOString()
      });

      // Save changes
      appt.start_datetime = newStart;
      appt.end_datetime = newEnd;
      appt.status = "confirmed";
      await appt.save();

      return res.json({ appointment: appt });
    }

    return res.status(400).json({ error: "Invalid status or missing fields" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update appointment" });
  }
};


export const getPendingAppointments = async (req, res) => {
  try {
    const lawyerId = req.user._id;

    const appointments = await Appointment.find({
      lawyer_id: lawyerId,
      status: 'pending'
    }).populate('client_id', 'name email phone');

    const formatted = appointments.map(app => ({
      _id: app._id,
      clientName: app.client_id.name,
      clientEmail: app.client_id.email,
      clientPhone: app.client_id.phone || '',
      requestedDateTime: app.start_datetime,
      message: app.notes || '',
      createdAt: app.createdAt
    }));

    res.status(200).json(formatted);
  } catch (err) {
    console.error("Error fetching pending appointments:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const acceptAppointment = async (req, res) => {
  try {
    const lawyerId = req.user._id;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment || appointment.lawyer_id.toString() !== lawyerId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    appointment.status = 'accepted';
    await appointment.save();

    return res.status(200).json({ message: 'Appointment accepted' });
  } catch (err) {
    console.error("Error accepting appointment:", err);
    return res.status(500).json({ message: 'Server error' });
  }
};


export const declineAppointment = async (req, res) => {
  try {
    const lawyerId = req.user._id;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment || appointment.lawyer_id.toString() !== lawyerId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    appointment.status = 'declined';
    await appointment.save();

    return res.status(200).json({ message: 'Appointment declined' });
  } catch (err) {
    console.error("Error declining appointment:", err);
    return res.status(500).json({ message: 'Server error' });
  }
};
