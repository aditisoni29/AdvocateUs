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
  profileComplete: { type: Boolean, default: true }, // For Google OAuth users who need to complete profile
  profileImage: String,
});

const Lawyer = User.discriminator('lawyer', lawyerSchema);
export default Lawyer;
