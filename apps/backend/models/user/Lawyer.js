import mongoose from 'mongoose';
import User from '../user.js';

const lawyerSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  contact_phone: {
    type: String,
    required: function () {
      return this.profileComplete !== false;
    }
  },
  barCouncilFile: {
    type: String,
    required: true
  },
  yearsOfExperience: {
    type: Number,
    min: 0,
    required: function () {
      return this.profileComplete !== false;
    }
  },
  specialties: [{
    type: String,
    required: function () {
      return this.profileComplete !== false;
    }
  }],
  address: {
    type: String,
    trim: true
  },
  profileComplete: {
    type: Boolean,
    default: true
  },
  profileImage: {
    type: String
  }
});

const Lawyer = User.discriminator('lawyer', lawyerSchema);
export default Lawyer;
