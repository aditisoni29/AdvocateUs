import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { customAlphabet } from 'nanoid';
const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);


const userSchema = new mongoose.Schema({
  // Basic Information


  employeeId: {
  type: String,
  unique: true,
  default: () => `EMP_${nanoid()}`
},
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
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  password: { 
    type: String, 
    required: true,
    select: false // Don't include password in queries by default
  },
  
  // User Type and Role
  userType: { 
    type: String, 
    enum: ['client', 'attorney', 'firm', 'admin'], 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['client', 'lawyer', 'admin'], 
    default: 'client' 
  },
  
  // Contact Information
  contact_phone: { 
    type: String, 
    required: true 
  },
  
  // Profile Information
  avatar: { 
    type: String, // cloudinary URL
    default: null
  },
  bio: { 
    type: String, 
    maxlength: 500 
  },
  
  // Attorney/Firm Specific Fields
  barNumber: { 
    type: String, 
    sparse: true // Allow multiple null values
  },
  yearsOfExperience: { 
    type: Number, 
    min: 0 
  },
  practiceAreas: [{ 
    type: String 
  }],
  specialties: [{ 
    type: String 
  }],
  
  // Firm Specific Fields
  firmName: { 
    type: String 
  },
  firmSize: { 
    type: String 
  },
  firmStructure: { 
    type: String, 
    enum: ['Sole Proprietorship', 'Partnership', 'LLP', 'PC', 'LLC'] 
  },
  foundedYear: { 
    type: Number 
  },
  jurisdictions: { 
    type: String 
  },
  mainOfficeLocation: { 
    type: String 
  },
  firmDescription: { 
    type: String 
  },
  billingInfo: { 
    type: String 
  },
  
  // Admin Specific Fields
  adminBarNumber: { 
    type: String 
  },
  adminPosition: { 
    type: String 
  },
  adminEmail: { 
    type: String 
  },
  
  // Authentication & Security
  refreshToken: { 
    type: String 
  },
  isEmailVerified: { 
    type: Boolean, 
    default: false 
  },
  emailVerificationToken: { 
    type: String 
  },
  passwordResetToken: { 
    type: String 
  },
  passwordResetExpires: { 
    type: Date 
  },
  
  // Account Status
  isActive: { 
    type: Boolean, 
    default: true 
  },
  isDeleted: { 
    type: Boolean, 
    default: false 
  },
  deletedAt: { 
    type: Date, 
    default: null 
  },
  
  // Calendar & Integration Settings
  timezone: { 
    type: String, 
    default: 'UTC' 
  },
  calendar_linked: { 
    type: Boolean, 
    default: false 
  },
  calendar_provider: { 
    type: String, 
    enum: ['google', 'outlook'], 
    default: null 
  },
  zoom_linked: { 
    type: Boolean, 
    default: false 
  },
  calendar_credentials: {
    accessToken: String,
    refreshToken: String,
    expiry_date: Number,
  },
  zoom_credentials: {
    accessToken: String,
    refreshToken: String,
    expiry_date: Number,
  },
  
  // Additional Fields
  watchHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Video",
  }],
  
  education: [
    {
      institution: { type: String, required: true },
      degree:      { type: String, required: true },
      year:        { type: String, required: true },
    }
  ],

  experience: [
    {
      title:   { type: String, required: true },
      company: { type: String, required: true },
      from:    { type: Date,   required: true },
      to:      { type: Date },           // leave null if still employed
    }
  ],

  recentCases: [
    { type: String } // e.g. "ABC Corp vs XYZ Ltd (2022) – Won $2.4M"
  ],
}, { 
  timestamps: true 
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for display name based on user type
userSchema.virtual('displayName').get(function() {
  if (this.userType === 'firm' && this.firmName) {
    return this.firmName;
  }
  return this.fullName;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (this.isNew && !this.employeeId) {
    this.employeeId = `EMP_${nanoid()}`;
  }
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});


// Password comparison method
UserSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Alternative method name for compatibility
userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// Generate JWT access token
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
       employeeId: this.employeeId,  
      email: this.email,
      userType: this.userType,
      role: this.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m',
    }
  );
};

// Generate JWT refresh token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d',
    }
  );
};

// Soft delete method
userSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return await this.save();
};

// Restore method
userSchema.methods.restore = async function () {
  this.isDeleted = false;
  this.deletedAt = null;
  return await this.save();
};

// Filter out deleted users by default
userSchema.pre(/^find/, function (next) {
  if (!this.getQuery().includeDeleted) {
    this.find({ isDeleted: { $ne: true } });
  }
  next();
});



// Ensure virtual fields are serialized
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// If the "User" model already exists, reuse it. Otherwise, create it.
const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
