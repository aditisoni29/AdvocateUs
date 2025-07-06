// src/routes/invoice.js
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

import { requireRoles, verifyJwt } from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// All endpoints require a valid JWT
router.use(verifyJwt);

// Create invoice — only legal staff
router.post(
  '/',
  requireRoles('lawyer','employee','admin'),
  createInvoice
);

// List invoices — clients see their own, staff see all
router.get(
  '/',
  requireRoles('client','lawyer','employee','admin'),
  getInvoices
);

// Invoice summary — internal only
router.get(
  '/summary',
  requireRoles('lawyer','admin'),
  getInvoiceSummary
);

// Get single invoice — client owns or internal
router.get(
  '/:id',
  requireRoles('client','lawyer','employee','admin'),
  getInvoiceById
);

// Update invoice — only legal staff
router.put(
  '/:id',
  requireRoles('lawyer','employee','admin'),
  updateInvoice
);

// Delete invoice — admin only
router.delete(
  '/:id',
  requireRoles('admin'),
  deleteInvoice
);

// Download PDF — everyone with access
router.get(
  '/:id/download',
  requireRoles('client','lawyer','employee','admin'),
  generateInvoicePDF
);

// Send invoice email — legal staff
router.post(
  '/:id/send-email',
  requireRoles('lawyer','employee','admin'),
  sendInvoiceEmail
);

export default router;
