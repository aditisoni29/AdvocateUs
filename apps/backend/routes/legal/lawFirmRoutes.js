// src/routes/lawFirm.routes.js
import express from 'express';
import {
  createLawFirm,
  inviteUserToFirm,
  updateLawFirm
} from '../../controllers/legal/lawFirmController.js';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// POST   /api/v1/lawfirms             → create a new law firm (open registration)
router.post(
  '/',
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
