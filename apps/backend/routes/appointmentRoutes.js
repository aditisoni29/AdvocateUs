import express from "express";
import {
  acceptAppointment,
  bookAppointment,
  declineAppointment,
  getAppointmentById,
  getAppointmentsForClient,
  getAppointmentsForLawyer,
<<<<<<< HEAD
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { getAvailability } from "../controllers/legal/AvailabilityController.js"; // ✅ Consistent casing
// import {
//   getPendingAppointments,
//   acceptAppointment,
//   declineAppointment,
// } from "../controllers/legal/appointmentStatusController.js";
 // ✅ You may need this if you were using it in `stashed`
=======
  getPendingAppointments,
  updateAppointmentStatus
} from "../controllers/appointmentController.js";
import { getAvailability, setAvailability } from "../controllers/legal/AvailabilityController.js"; // <- case fixed
import { requireRoles, verifyJwt } from "../middlewares/auth/auth.middleware.js";
>>>>>>> 277ab200ec0f822ddecc61f54f46e3be23de59e6


const router = express.Router();
router.use(verifyJwt);


router.get("/lawyer", requireRoles('firm','admin','lawyer'),getAppointmentsForLawyer);
router.get("/client", requireRoles('client'),getAppointmentsForClient);


//seeing  availability
router.get("/:lawyerId",requireRoles("client","lawyer","admin","firm"),getAvailability);


//setting availability
router.post("/lawyer",requireRoles("lawyer","admin"),setAvailability);


// Clients can book a new appointment
// <<<<<<< feature-navbar-billing_siddhant
// router.post("/book", bookAppointment);

// // Check availability
// router.get("/availability/:lawyerId", getAvailability);

// // Lawyers & Admins: view all appointments for themselves
// router.get("/lawyer", getAppointmentsForLawyer);

// // Clients: view their own appointments
// router.get("/client", getAppointmentsForClient);

// // Anyone with a valid session (and matching role) can fetch details by ID
// router.get("/:appointmentId", getAppointmentById);

// // Cancel or reschedule (client, lawyer or admin)
// router.patch("/:appointmentId", updateAppointmentStatus);
// =======
router.post("/book", requireRoles('client','firm','admin'), bookAppointment);

<<<<<<< HEAD
// Additional endpoints (if required by your stashed changes)
//router.get("/pending", verifyJwt, getPendingAppointments);
//router.put("/:id/accept", verifyJwt, acceptAppointment);
//router.put("/:id/decline", verifyJwt, declineAppointment);
=======
// Get lawyer's availability
router.get('/availability/:lawyerId',requireRoles('client','firm','admin'), getAvailability);

// Lawyers & Admins: view their appointments

// Clients: view their appointments

// Anyone: fetch appointment by ID
router.get("/:appointmentId", requireRoles('client','admin','firm','attorney'),getAppointmentById);

// Reschedule or cancel
router.patch("/:appointmentId",requireRoles('client'), updateAppointmentStatus);


router.get('/pending',requireRoles('admin','lawyer') ,getPendingAppointments);


router.put('/:id/accept', requireRoles('lawyer'),acceptAppointment);


router.put('/:id/decline',requireRoles('lawyer'),  declineAppointment);
// >>>>>>> main
>>>>>>> 277ab200ec0f822ddecc61f54f46e3be23de59e6

export default router;
