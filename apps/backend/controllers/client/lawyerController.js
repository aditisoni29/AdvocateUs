// controllers/client/lawyerController.js
import LawyerAvailability from '../../models/legal/LawyerAvailability.js';
import Appointment from '../../models/Appointment.js';
import User from '../../models/user.js';
import moment from 'moment';


// ✅ Fetch Lawyer Availability
export async function getLawyerAvailability(req, res) {
  try {
    const { lawyerId } = req.params;
    const { date } = req.query;

    if (!lawyerId || !date) {
      return res.status(400).json({ message: 'Missing lawyerId or date' });
    }

    // find availability for that lawyer + date
    const availability = await LawyerAvailability.findOne({ lawyerId, date });

    if (!availability) {
      return res.status(200).json({ slots: [] }); // return empty instead of error
    }

    return res.status(200).json({ slots: availability.slots });
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}
