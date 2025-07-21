import express from "express";
import { verifyJwt, requireRoles } from "../middlewares/auth/auth.middleware.js";
import {
  bookAppointment,
  getAppointmentById,
  getAppointmentsForClient,
  getAppointmentsForLawyer,
  updateAppointmentStatus,
  getPendingAppointments,
  acceptAppointment,
  declineAppointment
} from "../controllers/appointmentController.js";
import { getAvailability } from "../controllers/legal/AvailabilityController.js"; // <- case fixed
import {verifyJwt,  from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Clients can book a new appointment
router.post("/book", verifyJwt, requireRoles('client'), bookAppointment);

// Get lawyer's availability
router.get('/availability/:lawyerId', getAvailability);

// Lawyers & Admins: view their appointments
router.get("/lawyer", getAppointmentsForLawyer);

// Clients: view their appointments
router.get("/client", getAppointmentsForClient);

// Anyone: fetch appointment by ID
router.get("/:appointmentId", getAppointmentById);

// Reschedule or cancel
router.patch("/:appointmentId", updateAppointmentStatus);


router.get('/pending', authMiddleware, getPendingAppointments);


router.put('/:id/accept', authMiddleware, acceptAppointment);


router.put('/:id/decline', authMiddleware, declineAppointment);

export default router;
