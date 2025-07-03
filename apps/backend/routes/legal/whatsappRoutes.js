import express from 'express';
import { handleWhatsAppWebhook } from '../controllers/whatsappController.js';
const router = express.Router();

router.post('/webhook/whatsapp', handleWhatsAppWebhook);
export default router;
