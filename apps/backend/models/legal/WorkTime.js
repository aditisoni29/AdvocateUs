// models/WorkTime.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const WorkTimeSchema = new Schema({
  // store the human-readable ID, not a second ObjectId
  employeeId: { 
    type: String, 
    ref: 'Employee', 
    required: true 
  },
  clockIn:  { 
    type: Date, 
    required: true, 
    default: () => new Date() 
  },
  clockOut: { 
    type: Date, 
    default: null 
  }
}, { timestamps: true });

const WorkTime = mongoose.models.WorkTime || mongoose.model('WorkTime', WorkTimeSchema);
export default WorkTime;
