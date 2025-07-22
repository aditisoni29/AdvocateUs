import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const notificationSchema = new Schema({
  lawyerId: { type: Schema.Types.ObjectId, ref: 'Lawyer', required: true },
  title:    { type: String, required: true },
  message:  { type: String, required: true },
  isUrgent: { type: Boolean, default: false },
  sentAt:   { type: Date, default: Date.now },
  type:     { type: String, enum: ['general', 'invite'], default: 'general' },
  status:   { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
});

const Notification = mongoose.models.Notification || model('Notification', notificationSchema);
export default Notification;