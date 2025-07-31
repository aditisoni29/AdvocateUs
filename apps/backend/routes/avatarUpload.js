import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import Client from '../models/user/Client.js';
import Lawyer from '../models/user/Lawyer.js';
import Firm from '../models/user/Firm.js';
import { verifyJwt, requireAuth } from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({ storage });

// ✅ Fixed middleware usage
router.post(
  '/upload-avatar',
  verifyJwt,
  requireAuth,
  upload.single('avatar'),
  async (req, res) => {
    if (!req.file) {
      console.warn(`[UPLOAD DEBUG] No file received from user ${req.user.email}`);
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const savedFilePath = path.join('uploads', req.file.filename);
    const avatarUrl = `${req.protocol}://${req.get('host')}/${savedFilePath}`;

    console.log(`[UPLOAD DEBUG] File uploaded by ${req.user.email}`);
    console.log(`[UPLOAD DEBUG] Original filename: ${req.file.originalname}`);
    console.log(`[UPLOAD DEBUG] Saved as: ${savedFilePath}`);

    const ModelMap = {
      client: Client,
      lawyer: Lawyer,
      firm: Firm,
    };

    const Model = ModelMap[req.user.role];
    if (!Model) {
      console.error(`[UPLOAD DEBUG] Invalid role: ${req.user.role}`);
      return res.status(400).json({ message: 'Invalid user role' });
    }

    const updatedUser = await Model.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    );

    console.log(`[UPLOAD DEBUG] Avatar URL updated in DB: ${updatedUser.avatar}`);

    res.json({ success: true, avatar: updatedUser.avatar });
  }
);


export default router;
