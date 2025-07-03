import express from 'express';
import Notification from '../models/Notification.js';
import Payments from '../models/Payment.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

const router = express.Router();

// — Lawyers —
router.get('/', async (req, res) => {
  const lawyers = await User
    .find({ role: 'lawyer' })
    .select('-password -refreshToken')
    .lean();   // ← return plain JS objects

  // inject an isOnline boolean (replace with real logic!)
  const withAvailability = lawyers.map(lawyer => ({
    ...lawyer,
    isOnline: Math.random() > 0.5 // demo: half “online”
  }));

  res.json(withAvailability);
});

// GET single
router.get('/:id', async (req, res) => {
  const user = await User
    .findById(req.params.id)
    .select('-password -refreshToken');
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});


// — Tasks —
router.post('/:id/tasks', async (req, res) => {
  const task = new Task({ lawyerId: req.params.id, ...req.body });
  await task.save();
  res.status(201).json(task);
});
router.get('/:id/tasks', async (req, res) => {
  const list = await Task.find({ lawyerId: req.params.id });
  res.json(list);
});

// — Notifications —
router.post('/:id/notifications', async (req, res) => {
  const notification = new Notification({ lawyerId: req.params.id, ...req.body });
  await notification.save();
  res.status(201).json(notification);
});
router.get('/:id/notifications', async (req, res) => {
  const list = await Notification.find({ lawyerId: req.params.id });
  res.json(list);
});

// — Payments —
router.post('/:id/payments', async (req, res) => {
  const payment = new Payments({ lawyerId: req.params.id, ...req.body });
  await payment.save();
  res.status(201).json(payment);
});
router.get('/:id/payments', async (req, res) => {
  const list = await Payments.find({ lawyerId: req.params.id });
  res.json(list);
});

export default router;
