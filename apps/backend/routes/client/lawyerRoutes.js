import express from 'express';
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

// ✅ GET /api/lawyers/:id — Fetch single lawyer by ID
router.get('/:id', (req, res) => {
  const lawyerId = req.params.id;
  const lawyer = mockLawyers.find((l) => l.id === lawyerId);

  if (!lawyer) {
    return res.status(404).json({ message: 'Lawyer not found' });
  }

  res.json(lawyer);
});

// ✅ GET /api/lawyers/:id/availability — Return fixed slots
router.get('/:id/availability', (req, res) => {
  const lawyerId = req.params.id;

  // You can later customize based on lawyerId if needed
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

export default router;
