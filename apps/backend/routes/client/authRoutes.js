import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import csrf from 'csurf';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../../models/user.js'; // Import the User model
import Client from '../../models/user/Client.js';
import Firm from '../../models/user/Firm.js';
import Lawyer from '../../models/user/Lawyer.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '../uploads');

const googleClient = new OAuth2Client('993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG and PDF files are allowed.'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided.' });
  }

  if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is not set in environment variables');
    return res.status(500).json({ message: 'Server configuration error. Please contact administrator.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('[VerifyToken] Decoded token:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('[VerifyToken] Token verification failed:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// Verify token route (using MongoDB)
router.get('/verify', verifyToken, async (req, res) => {
  try {
    console.log('[Verify] Token payload:', req.user);
    
    // Find user by ID in MongoDB
    const userId = req.user._id;
    console.log('[Verify] Looking for user with ID:', userId);
    
    const user = await User.findById(userId).select('-password'); // Exclude password
    
    if (!user) {
      console.error('[Verify] User not found for ID:', userId);
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('[Verify] User found:', { id: user._id, email: user.email, role: user.role });
    res.json({ user });
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(500).json({ message: 'Server error during token verification.' });
  }
});

// Debug endpoint to check what's in the token
router.get('/debug-token', verifyToken, async (req, res) => {
  try {
    console.log('[DebugToken] Full request user object:', req.user);
    console.log('[DebugToken] User ID from token:', req.user._id);
    
    // Find user by ID
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    res.json({
      tokenPayload: req.user,
      userId: userId,
      userFound: !!user,
      user: user ? { id: user._id, email: user.email, role: user.role } : null
    });
  } catch (err) {
    console.error('[DebugToken] Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Auth service is running.' });
});

// Simple token test endpoint (no verification required)
router.get('/test-token', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.json({ hasToken: false, message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ 
      hasToken: true, 
      valid: true, 
      payload: decoded,
      message: 'Token is valid' 
    });
  } catch (err) {
    res.json({ 
      hasToken: true, 
      valid: false, 
      error: err.message,
      message: 'Token is invalid' 
    });
  }
});

// Debug endpoint to check users in database
router.get('/debug/users', async (req, res) => {
  try {
    const users = await User.find({}).select('email role createdAt').lean();
    console.log('🔍 Debug: All users in database:', users);
    res.json({ 
      message: 'Users found in database',
      count: users.length,
      users: users.map(u => ({ email: u.email, role: u.role, createdAt: u.createdAt }))
    });
  } catch (err) {
    console.error('❌ Debug endpoint error:', err);
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});

// Debug endpoint to test password for a specific user
router.post('/debug/test-password', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    
    console.log('🔍 Debug: Testing password for:', email);
    
    // Try different ways to find the user
    const user1 = await User.findOne({ email });
    const user2 = await User.findOne({ email }).select('+password');
    const user3 = await Client.findOne({ email });
    const user4 = await Client.findOne({ email }).select('+password');
    
    console.log('🔍 Debug: User search results:', {
      user1: user1 ? { id: user1._id, role: user1.role, hasPassword: !!user1.password } : null,
      user2: user2 ? { id: user2._id, role: user2.role, hasPassword: !!user2.password } : null,
      user3: user3 ? { id: user3._id, role: user3.role, hasPassword: !!user3.password } : null,
      user4: user4 ? { id: user4._id, role: user4.role, hasPassword: !!user4.password } : null,
    });
    
    // Use the user with password if available
    const user = user2 || user4;
    
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    if (!user.password) {
      return res.status(400).json({ message: 'User has no password field.' });
    }
    
    const isMatch = await user.comparePassword(password);
    
    res.json({
      message: 'Password test completed',
      userFound: !!user,
      hasPassword: !!user.password,
      passwordMatch: isMatch,
      userRole: user.role,
      userId: user._id
    });
  } catch (err) {
    console.error('❌ Debug password test error:', err);
    res.status(500).json({ message: 'Error testing password', error: err.message });
  }
});

// CSRF Token endpoint - no CSRF protection needed for this endpoint
const csrfProtection = csrf({ cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600 } });
router.get('/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Signup route (using MongoDB)
router.post('/signup', upload.single('idProof'), async (req, res) => {
  console.log('=== SIGNUP ROUTE HIT ===');
  console.log('Request body:', req.body);
  console.log('Request file:', req.file);
  
  try {
    // Default to client if userType is not provided (for Signup.jsx component)
    const userType = req.body.userType || 'client';
    console.log('=== USER TYPE DEBUG ===');
    console.log('userType:', userType);
    console.log('userType === "client":', userType === 'client');
    console.log('userType === "lawyer":', userType === 'lawyer');
    console.log('userType === "attorney":', userType === 'attorney');
    console.log('userType === "firm":', userType === 'firm');
    console.log('=======================');
    
    let user;

    if (userType === 'client') {
      // Debug: Log what we're receiving
      console.log('Client signup request body:', {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        password: req.body.password ? '[HIDDEN]' : 'MISSING',
        userType: req.body.userType
      });
      
      // Validate required fields
      if (!req.body.name || !req.body.email || !req.body.phone || !req.body.password) {
        console.log('Validation failed - missing fields:', {
          name: !req.body.name,
          email: !req.body.email,
          phone: !req.body.phone,
          password: !req.body.password
        });
        return res.status(400).json({ message: 'All required fields are missing for client.' });
      }
      
      // Clean phone number - remove any non-digit characters
      const cleanPhone = req.body.phone.replace(/\D/g, '');
      
      // Validate phone number format
      if (cleanPhone.length !== 10) {
        return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
      }
      
      user = new Client({
        email: req.body.email,
        password: req.body.password,
        role: 'client',
        name: req.body.name,
        phone: cleanPhone,
        idProof: req.file ? req.file.filename : undefined
      });
    } else if (userType === 'lawyer' || userType === 'attorney') {
      console.log('Lawyer signup validation - checking fields:', {
        firstName: !!req.body.firstName,
        lastName: !!req.body.lastName,
        contact_phone: !!req.body.contact_phone,
        email: !!req.body.email,
        password: !!req.body.password,
        barNumber: !!req.body.barNumber,
        yearsOfExperience: !!req.body.yearsOfExperience,
        specialties: !!req.body.specialties
      });
      
      if (!req.body.firstName || !req.body.lastName || !req.body.contact_phone || !req.body.email || !req.body.password || !req.body.barNumber || !req.body.yearsOfExperience || !req.body.specialties) {
        console.log('Lawyer validation failed - missing fields');
        return res.status(400).json({ message: 'All required fields are missing for lawyer.' });
      }
      user = new Lawyer({
        email: req.body.email,
        password: req.body.password,
        role: 'lawyer',
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        contact_phone: req.body.contact_phone,
        barNumber: req.body.barNumber,
        yearsOfExperience: req.body.yearsOfExperience,
        specialties: JSON.parse(req.body.specialties),
        idProof: req.file ? req.file.filename : undefined
      });
      console.log('Lawyer user object created successfully');
    } else if (userType === 'firm') {
      if (!req.body.fullName || !req.body.email || !req.body.phone || !req.body.password || !req.body.firmName || !req.body.firmAddress || !req.body.regNumber || !req.body.cityState || !req.body.barId || !req.body.years || !req.body.specialization) {
        return res.status(400).json({ message: 'All required fields are missing for law firm.' });
      }
      // Split fullName into firstName and lastName for contact person
      const nameParts = (req.body.fullName || '').trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      user = new Firm({
        email: req.body.email,
        password: req.body.password,
        role: 'firm',
        firstName,
        lastName,
        contact_phone: req.body.phone,
        firmName: req.body.firmName,
        firmAddress: req.body.firmAddress,
        regNumber: req.body.regNumber,
        cityState: req.body.cityState,
        website: req.body.website,
        barNumber: req.body.barId,
        yearsOfExperience: req.body.years,
        specialties: [req.body.specialization],
        idProof: req.file ? req.file.filename : undefined
      });
    } else {
      return res.status(400).json({ message: 'Invalid user type.' });
    }

    await user.save();

    // Validate JWT secret for signup
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET is not set in environment variables');
      return res.status(500).json({ message: 'Server configuration error. Please contact administrator.' });
    }

    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { ...user.toJSON(), password: undefined }
    });
  } catch (err) {
    console.error('Signup error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 11000) {
      // Duplicate key error (email already exists)
      return res.status(409).json({ message: 'Email already registered. Please use a different email or try logging in.' });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Maximum size is 5MB.' });
    }
    res.status(500).json({ message: 'Server error during signup. Please try again.' });
  }
});

// Login route (using MongoDB)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Email:', email);
    console.log('Password provided:', password ? '[HIDDEN]' : 'MISSING');
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Try to find user with password field included
    const user = await User.findOne({ email }).select('+password');
    console.log('User found:', user ? {
      id: user._id,
      email: user.email,
      role: user.role,
      hasPassword: !!user.password,
      passwordStartsWith: user.password ? user.password.substring(0, 7) : 'NO_PASSWORD'
    } : 'NO_USER');

    if (!user) {
      console.log('❌ User not found for email:', email);
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    console.log('✅ User found:', {
      id: user._id,
      email: user.email,
      role: user.role,
      hasPassword: !!user.password,
      passwordStartsWith: user.password ? user.password.substring(0, 7) : 'NO_PASSWORD'
    });

    const isMatch = await user.comparePassword(password);
    console.log('🔐 Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Password does not match for user:', email);
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    
    console.log('✅ Login successful for user:', email, 'role:', user.role);

    // Validate JWT secrets
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET is not set in environment variables');
      return res.status(500).json({ message: 'Server configuration error. Please contact administrator.' });
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { _id: user._id },
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save();

    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Login successful',
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim()
      }
    });
  } catch (err) {
    console.error('❌ Login error:', err);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// Google OAuth endpoint (using MongoDB)
router.post('/google', async (req, res) => {
  const { token } = req.body;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: '993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com',
    });
    const payload = ticket.getPayload();
    
    // Find user by googleId or email
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });
    
    if (!user) {
      // Create new user if doesn't exist
      user = new User({
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
        role: 'client', // Default to client for Google signups
        googleId: payload.sub,
        createdAt: new Date()
      });
      await user.save();
    } else {
      // Update existing user with Google ID if they signed up via email previously
      if (!user.googleId) {
        user.googleId = payload.sub;
        await user.save();
      }
    }

    // Validate JWT secret for Google OAuth
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET is not set in environment variables');
      return res.status(500).json({ message: 'Server configuration error. Please contact administrator.' });
    }

    // Generate JWT token
    const authToken = jwt.sign(
      { _id: user._id, email: user.email, role: user.role }, // Use MongoDB _id
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token: authToken,
      user: { ...user.toJSON(), password: undefined } // Return user object without password
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ message: 'Invalid Google token' });
  }
});

// Rate limiting middleware
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 attempts per window
  message: { message: 'Too many password reset attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Email transporter setup
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'Loaded' : 'Missing');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Password reset token storage (in production, use Redis or a database)
// const passwordResetTokens = new Map(); // REMOVE this for production

// Forgot password route
router.post('/forgot-password', passwordResetLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }
    const user = await User.findOne({ email });
    if (!user) {
      // Send a success response even if user not found to prevent email enumeration
      return res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
    }
    // Generate a reset token (using crypto built-in module)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const passwordResetExpires = Date.now() + 3600000; // 1 hour
    
    console.log('[ForgotPassword] Generated reset token for user:', user.email);
    console.log('[ForgotPassword] Reset token (first 10 chars):', resetToken.substring(0, 10) + '...');
    console.log('[ForgotPassword] Hashed token (first 10 chars):', passwordResetToken.substring(0, 10) + '...');
    console.log('[ForgotPassword] Token expires at:', new Date(passwordResetExpires));
    
    user.passwordResetToken = passwordResetToken;
    user.passwordResetExpires = passwordResetExpires;
    await user.save();
    
    console.log('[ForgotPassword] Token saved to database for user:', user.email);
    // Construct reset URL (replace with your frontend URL)
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    // Send email using Nodemailer
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset Request',
      text: `You are receiving this email because you (or someone else) has requested the reset of a password.\n\nPlease click on the following link, or paste this into your browser to complete the process:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email and your password will remain unchanged.`
    };
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error during password reset request.', error: err.message, stack: err.stack });
  }
});

// Reset password route
router.post('/reset-password', passwordResetLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    
    console.log('[ResetPassword] Received request:', { token: token ? 'PRESENT' : 'MISSING', password: password ? 'PRESENT' : 'MISSING' });
    
    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required.' });
    }

    // Hash the token to match the stored hashed token
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    console.log('[ResetPassword] Hashed token:', hashedToken.substring(0, 10) + '...');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    console.log('[ResetPassword] User found:', user ? { id: user._id, email: user.email } : 'NOT_FOUND');

    if (!user) {
      console.log('[ResetPassword] Invalid or expired token');
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    console.log('[ResetPassword] Updating password for user:', user.email);
    
    // Update password (will be hashed by pre-save middleware)
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    console.log('[ResetPassword] Password updated successfully for user:', user.email);
    res.json({ message: 'Password reset successful. You can now log in with your new password.' });
  } catch (err) {
    console.error('[ResetPassword] Error:', err);
    res.status(500).json({ message: 'Server error during password reset.' });
  }
});

// Protect routes middleware (uses verifyToken)
router.use(verifyToken);

// Get current user profile (protected route)
router.get('/me', async (req, res) => {
  try {
    // User is available on req.user from verifyToken middleware
    // Fetch fresh user data from DB if needed, excluding password
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ user });
  } catch (err) {
    console.error('Get user profile error:', err);
    res.status(500).json({ message: 'Server error fetching user profile.' });
  }
});

// Update user profile (protected route)
router.patch('/me', upload.single('profilePic'), async (req, res) => {
  try {
    const userId = req.user.id;
    const updates = { ...req.body };

    // If ID proof is uploaded, add its filename to updates
    if (req.file) {
      updates.idProof = req.file.filename;
    }

    // Handle password change separately for hashing
    if (updates.password) {
      // Mongoose pre-save middleware will hash the new password
      // We don't need to manually hash it here before updating
    }

    // Find and update the user
    const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password'); // Return updated doc and run schema validators

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Profile updated successfully.', user });

  } catch (err) {
    console.error('Update user profile error:', err);
    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Maximum size is 5MB.' });
    }
    res.status(500).json({ message: 'Server error updating user profile.', error: err.message, stack: err.stack });
  }
});

// Test password reset token endpoint
router.get('/test-reset-token/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });
    
    res.json({
      token: token.substring(0, 10) + '...',
      hashedToken: hashedToken.substring(0, 10) + '...',
      userFound: !!user,
      user: user ? { id: user._id, email: user.email } : null,
      expiresAt: user ? new Date(user.passwordResetExpires) : null,
      isExpired: user ? user.passwordResetExpires < Date.now() : null
    });
  } catch (err) {
    console.error('[TestResetToken] Error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router; 