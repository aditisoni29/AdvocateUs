// routes/invoice.js

import express from 'express';
import {
  createInvoice, getInvoices, getInvoiceById, updateInvoice,
  deleteInvoice, getInvoiceSummary, generateInvoicePDF, sendInvoiceEmail
} from '../controllers/invoiceController.js';
import authenticateToken from '../middleware/authenticateToken.js';

const router = express.Router();

router.post('/', createInvoice);
router.get('/', getInvoices);
router.get('/summary', getInvoiceSummary);
router.get('/:id', getInvoiceById);
router.put('/:id',  updateInvoice);
router.delete('/:id',  deleteInvoice);
router.get('/:id/download', generateInvoicePDF);
router.post('/:id/send-email', sendInvoiceEmail);

export default router;
