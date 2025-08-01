// models/User.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

const userSchema = new mongoose.Schema({
  email: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [ /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, 'Invalid email' ]
  },
  password: {
    type: String,
    required: function() {
      // Password is required only if googleId is not provided
      return !this.googleId;
    },
    minlength: 8,
    select: false
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true // Allows multiple null values
  },
  role: {
    type: String,
    required: true,
    enum: ['client', 'lawyer', 'firm', 'admin', 'employee']
  },
  idProof: String,
  isEmailVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  // Password reset fields
  passwordResetToken: String,
  passwordResetExpires: Date,
  // OTP fields for password reset verification
  passwordResetOTP: String,
  passwordResetOTPExpires: Date,
  // OTP lockout fields only
  failedOTPAttempts: { type: Number, default: 0 },
  otpLockedUntil: Date,
  // Audit logging for password resets
  passwordResetAuditLog: [{
    action: { type: String, enum: ['otp_requested', 'otp_verified', 'password_reset', 'otp_failed', 'reset_failed'] },
    timestamp: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String,
    success: { type: Boolean, default: false },
    details: String
  }],
  // Refresh token for JWT
  refreshToken: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  discriminatorKey: 'role',
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

userSchema.pre('save', async function(next) {
  if (this.isModified('password') && this.password) {
    // If password is already a bcrypt hash, skip re-hashing
    if (!this.password.startsWith('$2b$') && !this.password.startsWith('$2a$')) {
      console.log('[UserModel] Hashing password for user:', this.email);
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      console.log('[UserModel] Password hashed successfully');
    } else {
      console.log('[UserModel] Password already hashed, skipping');
    }
  }
  next();
});

// in models/user.js or wherever your base schema is
userSchema.methods.generateAccessToken = function () {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      role: this.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

userSchema.methods.generateRefreshToken = function () {
  if (!process.env.REFRESH_TOKEN_SECRET && !process.env.JWT_SECRET) {
    throw new Error("REFRESH_TOKEN_SECRET or JWT_SECRET is not set in environment variables");
  }
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      role: this.role
    },
    process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "30d" }
  );
};



userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);


export default User;