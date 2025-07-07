// models/User.js
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { customAlphabet } from 'nanoid'

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8)

const userSchema = new mongoose.Schema({
  // --- CORE FIELDS ---
  role: {
    type: String,
    enum: ['client','lawyer','admin','employee'],
    required: true
  },
  email: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [ /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, 'Invalid email' ]
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false
  },
  // for OAuth
  googleId: String,

  // --- CLIENT-SPECIFIC ---
  name: {
    type: String,
    trim: true,
    minlength: 2, maxlength: 100,
    required: function() { return this.role === 'client' }
  },
  phone: {
    type: String,
    match: [/^\d{10}$/, 'Must be 10 digits'],
    required: function() { return this.role === 'client' }
  },
  idProof: {
    type: String,
    required: false
  },

  // --- STAFF/FIRM/ADMIN SPECIFIC ---
  employeeId: {
    type: String,
    unique: true,
    default: () => `EMP_${nanoid()}`,
    required: function() {
      // only employees, attorneys, admins get an employeeId
      return ['attorney','employee','admin'].includes(this.role)
    }
  },
  firstName: {
    type: String, trim: true,
    required: function() {
      return ['attorney','employee','admin','firm'].includes(this.role)
    }
  },
  lastName: {
    type: String, trim: true,
    required: function() {
      return ['attorney','employee','admin','firm'].includes(this.role)
    }
  },
  contact_phone: {
    type: String,
    required: function() {
      return ['attorney','employee','admin','firm'].includes(this.role)
    }
  },

  // attorney-only
  barNumber: { type: String, sparse: true },
  yearsOfExperience: { type: Number, min: 0 },
  practiceAreas: [String],
  specialties: [String],

  // firm-only
  firmName: String,
  firmSize: String,
  firmStructure: { type: String, enum: ['Sole Proprietorship','Partnership','LLP','PC','LLC'] },
  foundedYear: Number,
  jurisdictions: String,
  mainOfficeLocation: String,
  firmDescription: String,
  billingInfo: String,

  // admin only
  adminPosition: String,

  // --- COMMON ---
  avatar: String,
  bio: { type: String, maxlength: 500 },
  picture: String,

  // tokens, flags
  refreshToken: String,
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,

  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date,

  // integrations
  timezone: { type: String, default: 'UTC' },
  calendar_linked: Boolean,
  calendar_provider: { type: String, enum: ['google','outlook'] },
  calendar_credentials: {
    accessToken: String,
    refreshToken: String,
    expiry_date: Number
  },
  zoom_linked: Boolean,
  zoom_credentials: {
    accessToken: String,
    refreshToken: String,
    expiry_date: Number
  },

  watchHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],

  education: [{
    institution: { type: String, required: true },
    degree:      { type: String, required: true },
    year:        { type: String, required: true },
  }],
  experience: [{
    title:   { type: String, required: true },
    company: { type: String, required: true },
    from:    { type: Date,   required: true },
    to:      { type: Date }
  }],
  recentCases: [String]

}, {
  discriminatorKey: 'role',
  timestamps: true,
  toJSON:    { virtuals: true },
  toObject:  { virtuals: true }
})

// — Password hashing —
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
  }
  next()
})

// — Compare password helper —
userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password)
}

// — JWT generators —
userSchema.methods.generateAccessToken = function() {
  return jwt.sign({
    sub: this._id,
    role: this.role,
    email: this.email
  }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m'
  })
}
userSchema.methods.generateRefreshToken = function() {
  return jwt.sign({ sub: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' })
}

// — Soft delete / restore —
userSchema.methods.softDelete = async function() {
  this.isDeleted = true
  this.deletedAt = new Date()
  return this.save()
}
userSchema.methods.restore = async function() {
  this.isDeleted = false
  this.deletedAt = null
  return this.save()
}
userSchema.pre(/^find/, function(next) {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false })
  }
  next()
})

// — Virtuals for display —
userSchema.virtual('fullName').get(function() {
  return this.role === 'client'
    ? this.name
    : `${this.firstName} ${this.lastName}`
})
userSchema.virtual('displayName').get(function() {
  if (this.role === 'firm' && this.firmName) return this.firmName
  return this.fullName
})

export default mongoose.models.User || mongoose.model('User', userSchema)
