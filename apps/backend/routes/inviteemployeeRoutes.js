import express from 'express';
import { requireRoles, verifyJwt } from '../middlewares/auth/auth.middleware.js';
import Notification from '../models/legal/Notification.js';
import Lawyer from '../models/user/Lawyer.js';

const router = express.Router();

// POST /api/v1/invite-employee
router.post('/inviteemployee', verifyJwt, requireRoles(['admin', 'firm']), async (req, res) => {
  const { email, message } = req.body;
  // TODO: Replace with actual authentication middleware to get firm/admin ID
  const firmId = req.user?._id || '687c0f07fe3d0206637dc804'; // <-- Use req.user._id if available, else hardcoded for testing
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  try {
    // Find the lawyer by email
    const lawyer = await Lawyer.findOne({ email });
    if (!lawyer) {
      return res.status(404).json({ message: 'Lawyer not found.' });
    }

    // Create notification document
    const notification = await Notification.create({
      lawyerId: lawyer._id,
      firmId: firmId, // <-- Ensure this is set
      title: 'You have been invited to join as an employee',
      message: message || '',
      type: 'invite',
      status: 'pending',
      sentAt: new Date(),
    });

    res.status(200).json({ message: 'Invitation sent and notification created!', notification });
  } catch (err) {
    console.error('InviteEmployee error:', err);
    res.status(500).json({ message: 'Failed to store notification.' });
  }
});

// GET /api/v1/pending-invites
router.get('/pending-invites', verifyJwt, requireRoles(['admin', 'firm']), async (req, res) => {
  try {
    const invites = await Notification.find({ type: 'invite', status: 'pending' })
      .populate('lawyerId', 'email firstName lastName name');
    res.json(invites);
  } catch (err) {
    console.log('pending invite erroe',err);
        res.status(500).json({ message: 'Failed to fetch pending invites.'});
  }
});

export default router;