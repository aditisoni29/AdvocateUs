import mongoose from 'mongoose';

const CalendarEventSchema = new mongoose.Schema({
  event_id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  date: { type: Date, required: true },
  user_id: { type: String, required: true },
  type: { type: String, default: 'personal' },
  location: { type: String, default: '' },
});

const CalendarEvent = mongoose.model('CalendarEvent', CalendarEventSchema);
export default CalendarEvent; 