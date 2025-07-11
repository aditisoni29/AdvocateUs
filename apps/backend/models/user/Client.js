import User from '../user.js';
import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true }
});

const Client = User.discriminator('client', clientSchema);
export default Client; 