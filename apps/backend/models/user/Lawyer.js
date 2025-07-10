import User from '../user.js';
import mongoose from 'mongoose';

const lawyerSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  contact_phone: { type: String, required: true },
  barNumber: { type: String, required: true },
  yearsOfExperience: { type: Number, min: 0, required: true },
  specialties: [{ type: String, required: true }]
});

const Lawyer = User.discriminator('lawyer', lawyerSchema);
export default Lawyer; 