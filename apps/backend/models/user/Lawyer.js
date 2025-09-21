import mongoose from 'mongoose';
import User from '../user.js';

const lawyerSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  contact_phone: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  barNumber: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  yearsOfExperience: {
    type: Number,
    min: 0,
    required: function () {
      return this.profileComplete !== false;
    },
  },
  specialties: [
    {
      type: String,
      required: function () {
        return this.profileComplete !== false;
      },
    },
  ],
  address: { type: String, trim: true },
 
  // Professional Details fields
  consultationFee: { type: String, trim: true },
  location: { type: String, trim: true },
  availability: { type: String, default: 'Available', enum: ['Available', 'Not Available'] },
  specialization: { type: String, trim: true },
  language: { type: String, trim: true },
  bio: { type: String, trim: true },
  testimonials: { type: String, trim: true },
  profileComplete: { type: Boolean, default: true },
  profileImage: String

});

const Lawyer = User.discriminator('lawyer', lawyerSchema);
export default Lawyer;
