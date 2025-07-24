// src/routes/lawyer.js
import express from 'express';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import Notification from '../../models/legal/Notification.js';
import Payments from '../../models/legal/Payment.js';
import Task from '../../models/legal/Task.js';
import User from '../../models/user.js';
import onlineLawyers from '../../utils/legal/onlineLawyers.js'; // adjust path as needed
import Appointment from '../../models/Appointment.js';

const router = express.Router();

// Allow all authenticated users to access the list of lawyers and law firms
router.use(verifyJwt);

// — List all lawyers and law firms —
// GET /api/v1/lawyers
router.get('/', async (req, res) => {
  const lawyersAndFirms = await User
    .find({ role: { $in: ['lawyer', 'firm'] } })
    .select('-password -refreshToken')
    .lean();

  // Use real online status for lawyers only
  const withAvailability = lawyersAndFirms.map(user => ({
    ...user,
    isOnline: user.role === 'lawyer' ? onlineLawyers.has(user._id.toString()) : undefined
  }));

  res.json(withAvailability);
});

// — Get single lawyer —
// GET /api/v1/lawyers/:id
router.get('/:id', async (req, res) => {
  const user = await User
    .findById(req.params.id)
    .select('-password -refreshToken');
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

// — Tasks —
// POST create a task for a lawyer (admin only)
router.post('/:id/tasks', requireRoles('admin','firm'), async (req, res) => {
  const task = new Task({ lawyerId: req.params.id, ...req.body });
  await task.save();
  res.status(201).json(task);
});

// GET tasks for a lawyer (lawyer, employee, admin)
router.get('/:id/tasks', async (req, res) => {
  const tasks = await Task.find({ lawyerId: req.params.id });
  res.json(tasks);
});

// PATCH update a task's status
router.patch('/:lawyerId/tasks/:taskId', async (req, res) => {
  const { lawyerId, taskId } = req.params;
  const { completed } = req.body;
  const status = completed ? 'completed' : 'pending';
  const task = await Task.findOneAndUpdate(
    { _id: taskId, lawyerId },
    { status },
    { new: true }
  );
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  res.json({ success: true, task });
});

// — Notifications —
// POST create notification (admin only)
router.post('/:id/notifications', requireRoles('admin','firm'), async (req, res) => {
  const notification = new Notification({ lawyerId: req.params.id, ...req.body });
  await notification.save();
  res.status(201).json(notification);
});


router.post('/:id/appointments', verifyJwt, requireRoles('client'), async (req, res) => {
  try {
    const { date, reason } = req.body;

    const appointment = new Appointment({
      clientId: req.user._id,
      lawyerId: req.params.id,
      date,
      reason,
    });

    await appointment.save();
    res.status(201).json({ success: true, appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to book appointment' });
  }
});


// GET notifications for a lawyer (lawyer, employee, admin)
router.get('/:id/notifications', async (req, res) => {
  const list = await Notification.find({ lawyerId: req.params.id });
  res.json(list);
});

// — Payments —
// POST record a payment for lawyer (admin only)
router.post('/:id/payments', requireRoles('admin','firm'), async (req, res) => {
  const payment = new Payments({ lawyerId: req.params.id, ...req.body });
  await payment.save();
  res.status(201).json(payment);
});

// GET payments for a lawyer (lawyer, employee, admin)
router.get('/:id/payments', async (req, res) => {
  const list = await Payments.find({ lawyerId: req.params.id });
  res.json(list);
});

export default router;
