// routes/timeRoutes.js
import express from 'express';
import WorkTime from '../../models/legal/WorkTime.js';
import LeaveRequest from '../../models/legal/LeaveRequest.js';


const router = express.Router();

// Clock-in
router.post('/clock-in', async (req, res) => {
  const { employeeId } = req.body;
  const today = new Date();

  const newEntry = new WorkTime({ employeeId, clockIn: today });
  await newEntry.save();
  res.status(200).json({ message: 'Clocked in', entry: newEntry });
});

// Clock-out
router.post('/clock-out', async (req, res) => {
  const { employeeId } = req.body;

  const entry = await WorkTime.findOne({ employeeId, clockOut: null }).sort({ clockIn: -1 });
  if (!entry) return res.status(400).json({ message: 'No active clock-in found' });

  entry.clockOut = new Date();
  await entry.save();
  res.status(200).json({ message: 'Clocked out', entry });
});

// Submit leave request
router.post('/leave-request', async (req, res) => {
  const { employeeId, startDate, endDate, reason } = req.body;

  const leave = new LeaveRequest({ employeeId, startDate, endDate, reason });
  await leave.save();
  res.status(200).json({ message: 'Leave request submitted', leave });
});

// Admin: Get work time records
router.get('/admin/employee/:id/work-times', async (req, res) => {
  const employeeId = req.params.id;

  const times = await WorkTime.find({ employeeId });
  const leaves = await LeaveRequest.find({ employeeId });

  res.status(200).json({ workTimes: times, leaveRequests: leaves });
});


// GET clock-in status
router.get('/status/:employeeId', async (req, res) => {
  const { employeeId } = req.params;
  try {
    const openEntry = await WorkTime.findOne({ employeeId, clockOut: null }).sort({ clockIn: -1 });
    if (openEntry) {
      return res.json({
        isClockedIn: true,
        clockInTime: openEntry.clockIn,
        entryId: openEntry._id
      });
    }
    res.json({ isClockedIn: false });
  } catch (err) {
    console.error('[STATUS ERROR]', err);
    res.status(500).json({ message: 'Failed to check clock-in status' });
  }
});


export default router;
