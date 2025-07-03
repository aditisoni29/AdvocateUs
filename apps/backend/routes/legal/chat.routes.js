import express from 'express';
import upload from '../middlewares/uploadMiddleware.js';
import { verifyJwt } from '../middlewares/auth.middleware.js';
import { shareFile, getSharedFiles, sendMessage } from '../controllers/chatController.js';
import { authorizeRole } from '../middlewares/roleAuth.js';

const router = express.Router();

// Upload file
router.post('/files/share', verifyJwt, upload.single('file'), shareFile);
router.get('/files/:clientId', verifyJwt, getSharedFiles);

// 🔒 Role-based protected chat message route
router.post('/send', verifyJwt, authorizeRole("lawyer", "admin"), sendMessage);

export default router;
