import mongoose from 'mongoose';

const MeetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  participants: [{ type: String, required: true }],
  notes: { type: String },
  link: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const Meeting = mongoose.model('Meeting', MeetingSchema);
export default Meeting;
