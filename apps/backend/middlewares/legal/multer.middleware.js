import multer from "multer";

import fs from 'fs';
import path from 'path';

// Image Upload Storage (Do not modify this)
const imageStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "./public/temp");
    },
    filename: function (req, file, cb) {
        cb(null, `${parseInt(Math.random() * 100)}${file.originalname}`);
    },
});
export const upload = multer({ storage: imageStorage });

// Video Upload Storage
const videoStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "./public/temp"); // Temporary storage
    },
    filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});
export const uploadVideoMiddleware = multer({ storage: videoStorage });


const TEMP_DIR = path.join(process.cwd(), 'public', 'temp');
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Multer storage: save everything under “backend/public/temp”
const tempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, TEMP_DIR);
  },
  filename: (req, file, cb) => {
    // We’ll prefix with a timestamp to avoid collisions
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${timestamp}-${safeName}`);
  }
});

// Export a “.single('file')” middleware
export const uploadTemp = multer({
  storage: tempStorage,
  limits: {
    fileSize: 20 * 1024 * 1024 // (20 MB max, adjust as needed)
  }
});