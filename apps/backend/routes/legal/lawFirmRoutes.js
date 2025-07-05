// src/routes/lawFirm.routes.js
import express from 'express';
import {
  createLawFirm,
  inviteUserToFirm,
  updateLawFirm
} from '../../controllers/legal/lawFirmController.js';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Protect all law firm routes with JWT auth
router.use(verifyJwt);

// POST   /api/v1/lawfirms             → create a new law firm (owner only)
router.post(
  '/',
  requireRoles('owner'),
  createLawFirm
);

// PUT    /api/v1/lawfirms/:id         → update firm details (owner, admin)
router.put(
  '/:id',
  requireRoles('owner','admin'),
  updateLawFirm
);

// POST   /api/v1/lawfirms/:id/invite  → invite user to firm (owner, admin)
router.post(
  '/:id/invite',
  requireRoles('owner','admin'),
  inviteUserToFirm
);

export default router;
