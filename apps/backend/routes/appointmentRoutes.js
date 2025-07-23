import express from "express";
import {
  bookAppointment,
  getAppointmentById,
  getAppointmentsForClient,
  getAppointmentsForLawyer,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { getAvailability } from "../controllers/legal/AvailabilityController.js"; // ✅ Consistent casing
import { verifyJwt } from "../middlewares/auth/auth.middleware.js"; // ✅ Assuming this is needed

const router = express.Router();

// Clients can book a new appointment
router.post("/book", bookAppointment);

// Check availability
router.get("/availability/:lawyerId", getAvailability);

// Lawyers & Admins: view all appointments for themselves
router.get("/lawyer", getAppointmentsForLawyer);

// Clients: view their own appointments
router.get("/client", getAppointmentsForClient);

// Anyone with a valid session (and matching role) can fetch details by ID
router.get("/:appointmentId", getAppointmentById);

// Cancel or reschedule (client, lawyer or admin)
router.patch("/:appointmentId", updateAppointmentStatus);

export default router;
