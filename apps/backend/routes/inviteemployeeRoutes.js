import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';
import Notification from '../models/legal/Notification.js';
import Lawyer from '../models/user/Lawyer.js';
import { sendEmail } from '../services/emailService.js';
import { employeeInviteEmail } from '../utils/emailTemplates.js';
import User from '../models/user.js';

const router = express.Router();

// POST /api/v1/invite-employee
router.post(
  '/inviteemployee',
  verifyJwt,
  requireRoles(['admin', 'firm', 'employee', 'lawyer']),
  async (req, res) => {
    const { email, message } = req.body;
    const firmId = req.user._id; // Use the authenticated user's ID as the firm ID
    console.log('Firm ID being used:', firmId);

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

      // Send email notification to the invited employee
      try {
        if (lawyer.email) {
          // Get firm name for the email
          let firmName = 'a law firm';
          try {
            const firmUser = await User.findById(firmId).select('firstName lastName name email');
            if (firmUser) {
              const f = (firmUser.firstName || '').trim();
              const l = (firmUser.lastName || '').trim();
              if (f || l) firmName = `${f} ${l}`.trim();
              else if (firmUser.name?.trim()) firmName = firmUser.name.trim();
            }
          } catch (firmErr) {
            console.warn('Could not fetch firm name for email:', firmErr);
          }

          const frontendUrl = process.env.FRONTEND_BASE_URL || process.env.REACT_APP_API_URL?.replace('/api', '') || '';
          const inviteLink = frontendUrl ? `${frontendUrl}/invites` : null;

          const emailHtml = employeeInviteEmail(firmName, message || '', inviteLink);
          await sendEmail(
            lawyer.email,
            'Employee Invitation - AdvocateUs',
            emailHtml
          );
          console.log('✅ Invite email sent to employee:', lawyer.email);
        }
      } catch (emailErr) {
        console.error('❌ Error sending invite email:', emailErr);
        // Don't fail the request if email fails
      }

      res.status(200).json({
        message: 'Invitation sent and notification created!',
        notification,
      });
    } catch (err) {
      console.error('InviteEmployee error:', err);
      res.status(500).json({ message: 'Failed to store notification.' });
    }
  }
);

// GET /api/v1/pending-invites
router.get(
  '/pending-invites',
  verifyJwt,
  requireRoles(['admin', 'firm', 'lawyer']),
  async (req, res) => {
    try {
      const invites = await Notification.find({
        type: 'invite',
        status: 'pending',
      }).populate('lawyerId', 'email firstName lastName name');
      res.json(invites);
    } catch (err) {
      console.log('pending invite erroe', err);
      res.status(500).json({ message: 'Failed to fetch pending invites.' });
    }
  }
);

export default router;
