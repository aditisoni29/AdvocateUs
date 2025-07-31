import express from 'express';
import Employee from '../../models/user/Employee.js';
import onlineLawyers from '../../utils/legal/onlineLawyers.js';
const router = express.Router();

// ✅ Mock lawyer data


// GET /:id
router.get('/:id', (req, res) => {
  const lawyer = mockLawyers.find(l => l.id === req.params.id);
  if (!lawyer) {
    return res.status(404).json({ message: 'Lawyer not found' });
  }

  res.json(lawyer);
});

// GET /:id/availability
router.get('/:id/availability', (req, res) => {
  // You can use req.query.date if you want to filter by date
  res.json({
    lawyerId,
    slots: [
      '09:00 AM',
      '10:00 AM',
      '11:00 AM',
      '02:00 PM',
      '03:00 PM',
      '04:00 PM',
    ],
  });
});

// GET / (return all employees from DB)
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find({}).lean();
    // Map DB fields to frontend structure
    const mapped = employees.map(employee => ({
      id: employee._id,
      name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
      specialties: employee.specialties || [],
      rating: employee.rating || 4.5, // Default/fake rating if not present
      reviewsCount: employee.reviewsCount || 0,
      yearsOfExperience: employee.yearsOfExperience || 0,
      consultationFee: employee.consultationFee || 0,
      profileImage: employee.profileImage || employee.avatar || '/default-avatar.png',
      email: employee.email,
      phone: employee.contact_phone || '',
      barNumber: employee.barNumber || '',
      firmId: employee.firmId || null,
      isOnline: onlineLawyers.has(employee._id.toString()), // Add online status
    }));
    res.json({ lawyers: mapped, total: mapped.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch employees', error: err.message });
  }
});

export default router; 
