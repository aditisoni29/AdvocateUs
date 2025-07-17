// middlewares/legal/multer.middleware.js

import fs from 'fs';
import multer from 'multer';
import path from 'path';

// 1) Ensure your upload directories exist
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const TEMP_DIR    = path.join(process.cwd(), 'public', 'temp');

for (const dir of [UPLOADS_DIR, TEMP_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 2) File filter (images, videos, pdfs—adjust as needed)
const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg','image/png',
    'video/mp4','video/quicktime',
    'application/pdf'
  ];
  cb(null, allowed.includes(file.mimetype));
};

// 3) Disk storage engines

// — for your “idProof” or “profilePic” uploads
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext      = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext)
                          .replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${basename}${ext}`);
  }
});

// — if you still need a temp folder
const tempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, TEMP_DIR);
  },
  filename: (req, file, cb) => {
    const ext      = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext)
                          .replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${basename}${ext}`);
  }
});

// 4) Export your middlewares

// Use this in your auth route: upload.single('idProof')
export const upload = multer({
  storage:    imageStorage,
  fileFilter,
  limits:     { fileSize: 5 * 1024 * 1024 }   // 5 MB max
});

// If you need a video-specific middleware:
export const uploadVideoMiddleware = multer({
  storage:    imageStorage,                   // or create a dedicated videoStorage
  fileFilter,
  limits:     { fileSize: 50 * 1024 * 1024 }  // 50 MB max
});

// For truly “temporary” uploads:
export const uploadTemp = multer({
  storage:    tempStorage,
  fileFilter,
  limits:     { fileSize: 20 * 1024 * 1024 }  // 20 MB max
});
