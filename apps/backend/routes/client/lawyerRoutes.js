import express from 'express';
import Employee from '../../models/user/Employee.js';
import onlineLawyers from '../../utils/legal/onlineLawyers.js';
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';

import moment from 'moment';
import * as lawyerController from '../../controllers/client/lawyerController.js';

const router = express.Router();

// ============================
// Get single lawyer by ID
// ============================
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).lean();
    if (!employee) {
      return res.status(404).json({ message: 'Lawyer not found' });
    }

    const lawyer = {
      id: employee._id,
      name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
      specialties: employee.specialties || [],
      rating: employee.rating || 4.5,
      reviewsCount: employee.reviewsCount || 0,
      yearsOfExperience: employee.yearsOfExperience || 0,
      consultationFee: employee.consultationFee || 0,
      profileImage:
        employee.profileImage || employee.avatar || '/default-avatar.png',
      email: employee.email,
      phone: employee.contact_phone || '',
      barNumber: employee.barNumber || '',
      firmId: employee.firmId || null,
      isOnline: onlineLawyers.has(employee._id.toString()),
    };

    res.json(lawyer);
  } catch (err) {
    console.error('Error fetching single lawyer:', err);
    res
      .status(500)
      .json({ message: 'Failed to fetch lawyer', error: err.message });
  }
});

// ============================
// Get lawyer availability (by date → day_of_week) - FIXED
// ============================
router.get('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res
        .status(400)
        .json({ message: 'Date query param is required (YYYY-MM-DD)' });
    }

    const availability = await LawyerAvailability.findOne({
      lawyerId: id,
      date,
    }).lean();

    if (
      !availability ||
      !availability.slots ||
      availability.slots.length === 0
    ) {
      return res.json({ lawyerId: id, slots: [] });
    }

    const formattedSlots = availability.slots.map((slotString) => {
      const [time, type] = slotString.split('|');
      return { start: time, mode: type, original: slotString };
    });

    res.json({
      lawyerId: id,
      slots: formattedSlots,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to fetch availability', error: err.message });
  }
});

// ============================
// Get all lawyers (employees)
// ============================
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find({}).lean();
    const mapped = employees.map((employee) => ({
      id: employee._id,
      name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
      specialties: employee.specialties || [],
      rating: employee.rating || 4.5,
      reviewsCount: employee.reviewsCount || 0,
      yearsOfExperience: employee.yearsOfExperience || 0,
      consultationFee: employee.consultationFee || 0,
      profileImage:
        employee.profileImage || employee.avatar || '/default-avatar.png',
      email: employee.email,
      phone: employee.contact_phone || '',
      barNumber: employee.barNumber || '',
      firmId: employee.firmId || null,
      isOnline: onlineLawyers.has(employee._id.toString()),
    }));

    res.json({ lawyers: mapped, total: mapped.length });
  } catch (err) {
    console.error('Error fetching lawyers:', err);
    res
      .status(500)
      .json({ message: 'Failed to fetch employees', error: err.message });
  }
});

// ============================
// Book appointment
// ============================
router.post('/appointments/book', lawyerController.bookAppointment);

export default router;
