// models/Employee.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const EmployeeSchema = new Schema({
  // tie this record to the User who already has an `employeeId`
  user: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },
  // bring in the nanoid you generated on User.save()
  employeeId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  role: { 
    type: String, 
    enum: ['employee', 'admin'], 
    default: 'employee' 
  }
}, { timestamps: true });

const Employee = mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);
export default Employee;
