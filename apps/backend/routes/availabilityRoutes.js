// src/routes/availabilityRoutes.js
import express from 'express';
import {
  getAvailability,
  getAllAvailability,
  setAvailability,
} from '../controllers/legal/availabilitycontroller.js';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// all availability endpoints require a valid JWT
router.use(verifyJwt);

/**
 * GET /api/v1/availability/lawyer/:lawyerId/all
 * • Get all availability for a lawyer (all days)
 */
router.get(
  '/lawyer/:lawyerId/all',
  requireRoles('lawyer', 'admin', 'employee'),
  getAllAvailability
);

/**
 * GET /api/v1/availability/:lawyerId
 * • Clients, Lawyers & Admins can fetch availability
 */
router.get(
  '/:lawyerId',
  requireRoles('client', 'lawyer', 'admin', 'employee'),
  getAvailability
);

/**
 * POST /api/v1/availability/lawyer
 * • Only Lawyers & Admins can set availability
 */
router.post(
  '/lawyer',
  requireRoles('lawyer', 'admin', 'employee'),
  setAvailability
);

export default router;
