import express from 'express';
import { verifyJwt } from '../middlewares/auth.middleware.js';
import { syncChatToCRM, getClientCRMInfo } from '../controllers/crmController.js';

const router = express.Router();

router.post('/sync-chat', verifyJwt, syncChatToCRM);
router.get('/client/:clientId', verifyJwt, getClientCRMInfo);

export default router;
