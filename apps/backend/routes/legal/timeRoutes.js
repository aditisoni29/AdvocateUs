// src/routes/timeRoutes.js
import express from 'express';
import mongoose from 'mongoose';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import LeaveRequest from '../../models/legal/LeaveRequest.js';
import WorkTime from '../../models/legal/WorkTime.js';
import Employee from '../../models/User.js';

const router = express.Router();

// helper: ensure the employee exists
async function validateEmployee(req, res, next) {
  const { employeeId } = req.body.employeeId ? req.body : req.query;
  if (!employeeId) return res.status(400).json({ error: 'Missing employeeId' });

  let emp = null;
  if (mongoose.Types.ObjectId.isValid(employeeId)) {
    emp = await Employee.findById(employeeId);
  }
  if (!emp) {
    emp = await Employee.findOne({ employeeId });
  }
  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  req.employee = emp;
  next();
}

// Clock-in: lawyers & employees
router.post(
  '/clock-in',
  verifyJwt,
  requireRoles('lawyer', 'employee'),
  validateEmployee,
  async (req, res) => {
    try {
      const entry = await new WorkTime({
        employeeId: req.employee.employeeId,
        clockIn: new Date()
      }).save();
      return res.json({ message: 'Clocked in', entry });
    } catch (err) {
      console.error('❌ clock-in error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Clock-out: lawyers & employees
router.post(
  '/clock-out',
  verifyJwt,
  requireRoles('lawyer', 'employee'),
  validateEmployee,
  async (req, res) => {
    try {
      const entry = await WorkTime
        .findOne({ employeeId: req.employee.employeeId, clockOut: null })
        .sort({ clockIn: -1 });
      if (!entry) {
        return res.status(400).json({ error: 'No active clock-in found' });
      }
      entry.clockOut = new Date();
      await entry.save();
      return res.json({ message: 'Clocked out', entry });
    } catch (err) {
      console.error('❌ clock-out error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Submit leave request: lawyers & employees
router.post(
  '/leave-request',
  verifyJwt,
  requireRoles('lawyer', 'employee'),
  validateEmployee,
  async (req, res) => {
    try {
      const { startDate, endDate, leaveType, reason } = req.body;
      const leave = await new LeaveRequest({
        employeeId: req.employee.employeeId,
        startDate, endDate, leaveType, reason
      }).save();
      return res.json({ message: 'Leave requested', leave });
    } catch (err) {
      console.error('❌ leave-request error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get time records: lawyers & employees
router.get(
  '/time-records',
  verifyJwt,
  requireRoles('lawyer'),
  validateEmployee,
  async (req, res) => {
    try {
      const entries = await WorkTime
        .find({ employeeId: req.employee.employeeId })
        .sort({ clockIn: -1 });
      const data = entries.map(e => ({
        id: e._id,
        date: e.clockIn,
        clockIn: e.clockIn.toISOString().substr(11, 8),
        clockOut: e.clockOut?.toISOString().substr(11, 8) || null
      }));
      return res.json(data);
    } catch (err) {
      console.error('❌ time-records error:', err);
      return res.status(500).json({ error: 'Could not fetch time records' });
    }
  }
);

// Get leave requests: lawyers & employees
router.get(
  '/leave-requests',
  verifyJwt,
  requireRoles('lawyer'),
  validateEmployee,
  async (req, res) => {
    try {
      const leaves = await LeaveRequest
        .find({ employeeId: req.employee.employeeId })
        .sort({ startDate: -1 });
      return res.json(leaves);
    } catch (err) {
      console.error('❌ leave-requests error:', err);
      return res.status(500).json({ error: 'Could not fetch leave requests' });
    }
  }
);

// Get current clock-in status: lawyers & employees
router.get(
  '/clock-status',
  verifyJwt,
  requireRoles('lawyer', 'employee'),
  validateEmployee,
  async (req, res) => {
    try {
      const active = await WorkTime.exists({
        employeeId: req.employee.employeeId,
        clockOut: null
      });
      return res.json({ isClockedIn: Boolean(active) });
    } catch (err) {
      console.error('❌ clock-status error:', err);
      return res.status(500).json({ error: 'Could not determine clock status' });
    }
  }
);

// Admin fetch time and leaves: admin only
router.get(
  '/admin/employee/:id/work-times',
  verifyJwt,
  requireRoles('admin'),
  validateEmployee,
  async (req, res) => {
    try {
      const { id: employeeId } = req.params;
      const workTimes = await WorkTime.find({ employeeId });
      const leaveRequests = await LeaveRequest.find({ employeeId });
      return res.json({ workTimes, leaveRequests });
    } catch (err) {
      console.error('❌ admin fetch error:', err);
      return res.status(500).json({ error: 'Could not fetch admin data' });
    }
  }
);

export default router;
