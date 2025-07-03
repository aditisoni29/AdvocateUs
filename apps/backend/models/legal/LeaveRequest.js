// models/LeaveRequest.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const LeaveRequestSchema = new Schema({
  employeeId: { 
    type: String, 
    ref: 'Employee', 
    required: true 
  },
  startDate: { 
    type: Date, 
    required: true 
  },
  endDate: { 
    type: Date, 
    required: true 
  },
  reason: {
    type: String,
    default: ''
  },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  }
}, { timestamps: true });

const LeaveRequest = mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', LeaveRequestSchema);
export default LeaveRequest;
