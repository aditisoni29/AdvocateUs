// routes/attorneyRequests.js
import express from 'express';
import { requireRoles, verifyJwt } from '../../middlewares/auth/auth.middleware.js'; // Adjust path as needed
import AppointmentRequest from '../../models/legal/AppointmentRequests.js';

const router = express.Router();

// Create a new appointment request (clients can create requests)
router.post('/requests', verifyJwt, requireRoles('client'), async (req, res) => {
  try {
    console.log('=== APPOINTMENT REQUEST DEBUG ===');
    console.log('User from token:', req.user);
    console.log('User role:', req.user.role);
    console.log('Request body:', req.body);
    
    const { lawyer } = req.body;
    
    if (!lawyer) {
      return res.status(400).json({ error: 'Lawyer ID is required' });
    }

    // Check if a request already exists for this client-lawyer pair
    const existingRequest = await AppointmentRequest.findOne({
      client: req.user._id,
      lawyer: lawyer,
      status: { $in: ['Pending', 'Accepted'] }
    });

    if (existingRequest) {
      return res.status(400).json({ error: 'You already have a pending or accepted request with this lawyer' });
    }

    const appointmentRequest = new AppointmentRequest({
      client: req.user._id,
      lawyer: lawyer,
      time: new Date(), // Default to current time, can be updated later
      type: req.body.type || 'Consultation',
      status: 'Pending'
    });

    await appointmentRequest.save();
    
    console.log('Appointment request created successfully:', appointmentRequest);
    
    res.status(201).json({
      success: true,
      message: 'Appointment request sent successfully',
      request: appointmentRequest
    });
  } catch (err) {
    console.error('Error creating appointment request:', err);
    res.status(500).json({ error: 'Failed to create appointment request' });
  }
});

// Get all requests for the logged-in attorney
router.get('/requests', verifyJwt, requireRoles('lawyer','employee','admin'), async (req, res) => {
  try {
    console.log('=== FETCHING ATTORNEY REQUESTS ===');
    console.log('Logged in user:', req.user);
    console.log('User ID:', req.user._id);
    console.log('User role:', req.user.role);
    
    // First, let's check if there are any appointment requests at all
    const allRequests = await AppointmentRequest.find({}).populate('client', 'name email').populate('lawyer', 'firstName lastName email');
    console.log('All appointment requests in database:', allRequests);
    
    const requests = await AppointmentRequest.find({ lawyer: req.user._id })
      .populate('client', 'name email')
      .sort({ createdAt: -1 });
    
    console.log('Found requests:', requests);
    console.log('Number of requests:', requests.length);
    
    const formattedRequests = requests.map(r => {
      console.log('Processing request:', r);
      console.log('Client object:', r.client);
      
      // Handle different client data structures
      let clientName = 'Unknown Client';
      if (r.client) {
        if (r.client.name) {
          clientName = r.client.name;
        } else if (r.client.firstName && r.client.lastName) {
          clientName = `${r.client.firstName} ${r.client.lastName}`;
        } else if (r.client.email) {
          clientName = r.client.email;
        }
      }
      
      return {
        _id: r._id,
        clientName: clientName,
        clientEmail: r.client?.email || 'No email',
        time: r.time,
        type: r.type,
        status: r.status,
      };
    });
    
    console.log('Formatted requests:', formattedRequests);
    
    res.json(formattedRequests);
  } catch (err) {
    console.error('Error fetching attorney requests:', err);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Accept a request
router.post('/requests/:id/accept', verifyJwt, requireRoles('lawyer','employee','admin'), async (req, res) => {
  try {
    const request = await AppointmentRequest.findOneAndUpdate(
      { _id: req.params.id, lawyer: req.user._id },
      { status: 'Accepted' },
      { new: true }
    );
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json({ success: true, status: request.status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update request' });
  }
});

// Reject a request
router.post('/requests/:id/reject', verifyJwt, requireRoles('lawyer','employee','admin'), async (req, res) => {
  try {
    const request = await AppointmentRequest.findOneAndUpdate(
      { _id: req.params.id, lawyer: req.user._id },
      { status: 'Rejected' },
      { new: true }
    );
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json({ success: true, status: request.status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update request' });
  }
});

export default router;