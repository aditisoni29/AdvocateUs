import express from 'express';
import User from '../../models/user.js';
const router = express.Router();

// ✅ Mock lawyer data
const mockLawyers = [
  {
    id: '1',
    name: 'Sarah Johnson',
    specialties: ['Family Law', 'Divorce'],
    rating: 4.8,
    reviewsCount: 120,
    yearsOfExperience: 10,
    consultationFee: 150,
    profileImage: '/default-avatar.png',
  },
  {
    id: '2',
    name: 'Michael Chen',
    specialties: ['Property Law', 'Real Estate'],
    rating: 4.6,
    reviewsCount: 98,
    yearsOfExperience: 8,
    consultationFee: 120,
    profileImage: '/default-avatar.png',
  },
  // ➕ Add more mock lawyers here as needed
];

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

// GET / (return all lawyers from DB)
router.get('/', async (req, res) => {
  try {
    const lawyers = await User.find({ role: 'lawyer' }).lean();
    // Map DB fields to frontend structure
    const mapped = lawyers.map(lawyer => ({
      id: lawyer._id,
      name: lawyer.name || `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim(),
      specialties: lawyer.specialties || [],
      rating: lawyer.rating || 4.5, // Default/fake rating if not present
      reviewsCount: lawyer.reviewsCount || 0,
      yearsOfExperience: lawyer.yearsOfExperience || lawyer.experience || 0,
      consultationFee: lawyer.consultationFee || 0,
      profileImage: lawyer.profileImage || lawyer.avatar || '/default-avatar.png',
      email: lawyer.email,
      phone: lawyer.phone || lawyer.contact_phone || '',
    }));
    res.json({ lawyers: mapped, total: mapped.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch lawyers', error: err.message });
  }
});

export default router; 
