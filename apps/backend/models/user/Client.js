import mongoose from 'mongoose';
import User from '../user.js';

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { 
    type: String, 
    required: function() {
      // Phone is required only if user has a password (not Google OAuth)
      return !this.googleId;
    }
  },
  address: { type: String, trim: true },
  profileImage: String,
  avatar: { type: String, default: '' }
});

const Client = User.discriminator('client', clientSchema);
export default Client; 