import express from 'express';
import {
  acceptAppointment,
  declineAppointment,
  getAppointmentById,
  getAppointmentsForClient,
  getAppointmentsForLawyer,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { bookAppointment } from '../controllers/appointmentController.js';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';
// import {
//   getPendingAppointments,
//   acceptAppointment,
//   declineAppointment,
// } from "../controllers/legal/appointmentStatusController.js";
// ✅ You may need this if you were using it in `stashed`

const router = express.Router();
router.use(verifyJwt);

router.get(
  '/lawyer',
  requireRoles('firm', 'admin', 'lawyer', 'employee'),
  getAppointmentsForLawyer
);
router.get('/client', requireRoles('client'), getAppointmentsForClient);

// Clients can book a new appointment
router.post("/book", bookAppointment);

// Anyone: fetch appointment by ID
router.get(
  '/:appointmentId',
  requireRoles('client', 'admin', 'firm', 'attorney', 'employee'),
  getAppointmentById
);

// Reschedule or cancel
router.patch(
  '/:appointmentId',
  requireRoles('client'),
  updateAppointmentStatus
);

//router.get('/pending',requireRoles('admin','lawyer') ,getPendingAppointments);

router.put('/:id/accept', requireRoles('lawyer'), acceptAppointment);

router.put('/:id/decline', requireRoles('lawyer'), declineAppointment);
// >>>>>>> main

export default router;
