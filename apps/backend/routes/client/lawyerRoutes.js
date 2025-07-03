import express from 'express';
const router = express.Router();

// Mock lawyer data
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
  // Add more mock lawyers as needed
];

// GET /api/lawyers/:id
router.get('/api/lawyers/:id', (req, res) => {
  const lawyer = mockLawyers.find(l => l.id === req.params.id);
  if (!lawyer) {
    return res.status(404).json({ message: 'Lawyer not found' });
  }
  res.json(lawyer);
});

// GET /api/lawyers/:id/availability
router.get('/api/lawyers/:id/availability', (req, res) => {
  // You can use req.query.date if you want to filter by date
  res.json({
    slots: [
      '09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'
    ]
  });
});

export default router; 