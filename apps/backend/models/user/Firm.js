import User from '../user.js';
import mongoose from 'mongoose';

const firmSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true }, // Contact person
  lastName: { type: String, required: true, trim: true },
  contact_phone: { type: String, required: true },
  firmName: { type: String, required: true },
  firmAddress: { type: String, required: true },
  regNumber: { type: String, required: true },
  cityState: { type: String, required: true },
  website: String,
  barNumber: { type: String, required: true },
  yearsOfExperience: { type: Number, min: 0, required: true },
  specialties: [{ type: String, required: true }]
});

const Firm = User.discriminator('firm', firmSchema);
export default Firm; 