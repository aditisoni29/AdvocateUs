import express from 'express';
import { getProfile, login, register, logout } from '../controllers/authController.js';
import { requireRole, verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', verifyToken, getProfile);
router.post('/logout', verifyToken, logout);

// Example of a role-specific route (e.g., admin dashboard)
router.get('/admin-dashboard', verifyToken, requireRole('admin'), (req, res) => {
  res.status(200).json({ message: 'Welcome to the Admin Dashboard' });
});

export default router;