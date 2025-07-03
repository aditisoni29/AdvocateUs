// routes/caseRoutes.js
import express from 'express';
import {
  createOrUpdateCase,
  getCaseByNumber,
  listCases
} from '../controllers/caseController.js';

const router = express.Router();

// GET   /api/v1/cases          → list all cases
router.get('/', listCases);

// POST  /api/v1/cases          → create or upsert a case
router.post('/', createOrUpdateCase);

// GET   /api/v1/cases/:caseNumber → fetch a single case
router.get('/:caseNumber(*)', getCaseByNumber);

export default router;

// Jwt bhi add karna he ⚡⚡