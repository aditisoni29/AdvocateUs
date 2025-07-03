import express from 'express';
import {
  createInvoice,
  deleteInvoice,
  generateInvoicePDF,
  getInvoiceById,
  getInvoices,
  getInvoiceSummary,
  sendInvoiceEmail,
  updateInvoice
} from '../controllers/invoiceController.js';
//import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post('/', createInvoice);
router.get('/', getInvoices);
router.get('/summary', getInvoiceSummary);
router.get('/:id', getInvoiceById);
router.put('/:id',  updateInvoice);
router.delete('/:id', deleteInvoice);
router.get('/:id/download',  generateInvoicePDF);
router.post('/:id/send-email', sendInvoiceEmail);

// ✅ THIS IS THE FIX
export default router;
