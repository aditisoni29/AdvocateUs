import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Setup Multer Storage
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

// Upload avatar
router.post('/upload-avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  // If user auth middleware is applied, you can do:
  // req.user.avatar = avatarUrl; user.save(); (if you use JWT auth)
  
  return res.json({ success: true, avatar: avatarUrl });
});

export default router;
