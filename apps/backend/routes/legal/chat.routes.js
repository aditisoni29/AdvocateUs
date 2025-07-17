import express from 'express';
import { getSharedFiles, listThreads, sendMessage, shareFile } from '../../controllers/legal/chatController.js';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import upload from '../../middlewares/uploadMiddleware.js';

const router = express.Router();

// Upload file
router.post('/files/share', verifyJwt, upload.single('file'), shareFile);
router.get('/files/:clientId', verifyJwt, getSharedFiles);
router.get('/threads', verifyJwt, requireRoles("lawyer", "admin","firm"), listThreads);

// 🔒 Role-based protected chat message route
router.post('/send', verifyJwt, requireRoles("lawyer", "admin","firm"), sendMessage);

export default router;
