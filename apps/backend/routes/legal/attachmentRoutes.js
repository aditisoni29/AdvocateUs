// routes/attachmentRoutes.js
import express from 'express';
import {
    saveAttachment
} from '../controllers/attachmentController.js';
import { verifyJwt } from "../middlewares/auth.Middleware.js";

const router = express.Router();

// Twilio webhook (you already have)
// router.post('/whatsapp', handleWhatsAppWebhook);

// Gmail listener is a script, not a route

// **New**: after user picks folder, front-end calls this:
router.post(
  '/pending/:id/save',
  verifyJwt,
  saveAttachment
);

export default router;
