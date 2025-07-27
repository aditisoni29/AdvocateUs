import express from 'express';
import {
  getProfile,
  listAllUsers,
  login,
  logout,
  register,
  verifyEmail, // ✅ NEW
} from '../controllers/legal/authController.js';
import { requireRoles, verifyJwt } from '../middlewares/auth/auth.middleware.js';
import { upload } from '../middlewares/legal/multer.middleware.js';

const router = express.Router();

// --------------------- Public Routes ---------------------

router.post(
  '/register',
  (req, res, next) => {
    console.log('[REGISTER ROUTE] Incoming request');
    next();
  },
  upload.single('idProof'),
  (req, res, next) => {
    console.log('[REGISTER ROUTE] After multer:', {
      body: req.body,
      file: req.file,
    });
    next();
  },
  register
);

// Optional alternate signup route
router.post('/signup', register);

// ✅ Email verification route
router.get('/verify-email/:token', verifyEmail);

// Multer error handler
router.use((err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    console.error('[MULTER ERROR]', err);
    return res.status(400).json({ error: 'File upload error', details: err.message });
  }
  next(err);
});

router.post('/login', login);

// --------------------- Protected Routes ---------------------

router.get('/profile', verifyJwt, getProfile);
router.post('/logout', verifyJwt, logout);

// --------------------- Role-based Routes ---------------------

router.get('/admin-dashboard', verifyJwt, requireRoles('admin'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the Admin Dashboard' });
});

router.get('/lawyer-dashboard', verifyJwt, requireRoles('lawyer'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the Lawyer Dashboard' });
});

router.get('/client-dashboard', verifyJwt, requireRoles('client'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the Client Dashboard' });
});

// --------------------- Admin-only Routes ---------------------

router.get('/all-users', verifyJwt, requireRoles('admin'), listAllUsers);

// --------------------- Shared Role Management ---------------------

router.get('/lawyers', verifyJwt, requireRoles('admin', 'lawyer'), (req, res) => {
  res.status(200).json({ message: 'Lawyers list' });
});

router.get('/clients', verifyJwt, requireRoles('admin', 'lawyer'), (req, res) => {
  res.status(200).json({ message: 'Clients list' });
});

export default router;
