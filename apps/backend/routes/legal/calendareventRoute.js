// routes/calendarRoutes.js
import express from "express";
import {
  createEvent,
  deleteEvent,
  getEvent,
  updateEvent,
} from "../controllers/calendarEventController.js";
import asyncHandler from "../middlewares/asyncHandler.js";
import eventAuthMiddleware from "../middlewares/eventAuth.middleware.js";

const router = express.Router();

// === Calendar Event CRUD ===
// All event routes require the user to be authenticated & authorized
router.post(
  "/events",
  eventAuthMiddleware,
  asyncHandler(createEvent)
);

router.get(
  "/events",
  eventAuthMiddleware,
  asyncHandler(getEvent)
);

router.put(
  "/events/:id",
  eventAuthMiddleware,
  asyncHandler(updateEvent)
);

router.delete(
  "/events/:id",
  eventAuthMiddleware,
  asyncHandler(deleteEvent)
);

export default router;
