import crypto from 'crypto';
import csrf from 'csurf';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyEmailToken } from '../../controllers/client/authController.js';
import User from '../../models/user.js'; // Import the User model
import Client from '../../models/user/Client.js';
import Firm from '../../models/user/Firm.js';
import Lawyer from '../../models/user/Lawyer.js';
import { getPasswordResetAuditLog, getRecentPasswordResetAudits, logPasswordResetAudit } from '../../utils/auditLogger.js';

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
  console.log('=== VERIFY TOKEN MIDDLEWARE ===');
  console.log('Authorization header:', req.headers.authorization ? 'exists' : 'missing');
  const token = req.headers.authorization?.split(' ')[1];
  console.log('Extracted token:', token ? 'exists' : 'missing');
  
  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ message: 'No token provided.' });
  }

  if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is not set in environment variables');
    return res.status(500).json({ message: 'Server configuration error. Please contact administrator.' });
  }

  try {
    console.log('Verifying JWT token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verification failed:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// Verify token route (using MongoDB)
router.get('/verify', verifyToken, async (req, res) => {
  console.log('=== BACKEND VERIFY ROUTE HIT ===');
  console.log('req.user:', req.user);
  try {
    console.log('[Verify] Token payload:', req.user);
    
    // Find user by ID in MongoDB
    console.log('Looking for user with ID:', req.user._id);
    const user = await User.findById(req.user._id).select('-password'); // Exclude password
    console.log('Found user:', user ? 'yes' : 'no');
    
    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('Sending user data back to frontend');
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

// SendGrid test endpoint
router.get('/test-sendgrid', async (req, res) => {
  try {
    console.log('=== SENDGRID TEST ===');
    console.log('SENDGRID_KEY:', process.env.SENDGRID_KEY ? 'Present' : 'Missing');
    console.log('MAIL_FROM:', process.env.MAIL_FROM);
    
    if (!process.env.SENDGRID_KEY) {
      return res.status(500).json({ 
        error: 'SENDGRID_KEY is missing',
        message: 'Please check your environment variables'
      });
    }
    
    if (!process.env.MAIL_FROM) {
      return res.status(500).json({ 
        error: 'MAIL_FROM is missing',
        message: 'Please check your environment variables'
      });
    }
    
    // Test SendGrid API key by making a simple request
    const testMsg = {
      to: 'test@example.com',
      from: process.env.MAIL_FROM,
      subject: 'SendGrid Test',
      text: 'This is a test email to verify SendGrid configuration.'
    };
    
    console.log('Testing SendGrid with:', {
      from: process.env.MAIL_FROM,
      to: 'test@example.com'
    });
    
    await sgMail.send(testMsg);
    res.json({ 
      success: true, 
      message: 'SendGrid configuration is working',
      details: {
        apiKey: 'Present',
        senderEmail: process.env.MAIL_FROM
      }
    });
    
  } catch (error) {
    console.error('SendGrid test failed:', error);
    res.status(500).json({ 
      error: 'SendGrid test failed',
      message: error.message,
      code: error.code,
      details: {
        apiKey: process.env.SENDGRID_KEY ? 'Present' : 'Missing',
        senderEmail: process.env.MAIL_FROM || 'Missing'
      }
    });
  }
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

// Google OAuth endpoint (using MongoDB)// Replace your existing Google OAuth route in authRoutes.js with this:

router.post('/google', async (req, res) => {
  console.log('=== GOOGLE OAUTH REQUEST ===');
  console.log('Request body:', req.body);
  
  const { token, accountType } = req.body;
  
  try {
    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: '993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com',
    });
    
    const payload = ticket.getPayload();
    console.log('Google payload received for:', payload.email);
    
    // Find user by googleId or email
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });
    
    if (!user) {
      console.log('Creating new user from Google OAuth...');
      
      // FIXED: Create specific user type based on accountType
      const userRole = accountType === 'lawyer' || accountType === 'attorney' ? 'lawyer' 
                     : accountType === 'lawfirm' || accountType === 'firm' ? 'firm' 
                     : 'client';
      
      if (userRole === 'client') {
        user = new Client({
          name: payload.name,
          email: payload.email,
          picture: payload.picture,
          role: 'client',
          googleId: payload.sub,
          phone: '', // Required field - will need to be updated later
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date()
        });
      } else if (userRole === 'lawyer') {
        const nameParts = (payload.name || '').split(' ');
        user = new Lawyer({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: payload.email,
          picture: payload.picture,
          role: 'lawyer',
          googleId: payload.sub,
          contact_phone: '', // Required - needs to be filled later
          barNumber: '', // Required - needs to be filled later
          yearsOfExperience: 0,
          specialties: [],
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date()
        });
      } else if (userRole === 'firm') {
        const nameParts = (payload.name || '').split(' ');
        user = new Firm({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: payload.email,
          picture: payload.picture,
          role: 'firm',
          googleId: payload.sub,
          contact_phone: '',
          firmName: '',
          firmAddress: '',
          regNumber: '',
          cityState: '',
          barNumber: '',
          yearsOfExperience: 0,
          specialties: [],
          isEmailVerified: true, // Google users are pre-verified
          createdAt: new Date()
        });
      }
      
      await user.save();
      console.log('New user created with role:', userRole);
      
    } else {
      // Update existing user with Google ID if they signed up via email previously
      if (!user.googleId) {
        user.googleId = payload.sub;
        if (payload.picture && !user.picture) {
          user.picture = payload.picture;
        }
        // Set email as verified since Google has verified it
        user.isEmailVerified = true;
        await user.save();
      }
    }

    // FIXED: Use consistent JWT payload structure (_id instead of id)
    const authToken = jwt.sign(
      { _id: user._id, email: user.email, role: user.role }, // Use _id consistently
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Google OAuth successful for user:', user.email, 'Role:', user.role);

    res.json({
      token: authToken,
      user: { ...user.toJSON(), password: undefined }
    });
    
  } catch (error) {
    console.error('Google auth error:', error);
    
    if (error.message?.includes('Token used too late')) {
      return res.status(401).json({ message: 'Google token expired. Please try again.' });
    }
    
    res.status(500).json({ message: 'Google authentication failed. Please try again.' });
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
console.log('SENDGRID_KEY:', process.env.SENDGRID_KEY ? 'Loaded' : 'Missing');
console.log('MAIL_FROM:', process.env.MAIL_FROM);

// Use SendGrid for email sending
import sgMail from "@sendgrid/mail";

// Check if SendGrid key is properly configured
if (!process.env.SENDGRID_KEY) {
  console.error('❌ SENDGRID_KEY is missing from environment variables');
} else {
  console.log('✅ SENDGRID_KEY is configured');
  sgMail.setApiKey(process.env.SENDGRID_KEY);
}

if (!process.env.MAIL_FROM) {
  console.error('❌ MAIL_FROM is missing from environment variables');
} else {
  console.log('✅ MAIL_FROM is configured:', process.env.MAIL_FROM);
}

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
      // Log failed attempt for non-existent user
      await logPasswordResetAudit(email, 'otp_requested', false, req, 'User not found');
      // Send a success response even if user not found to prevent email enumeration
      return res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
    }
    
    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 300000; // 5 minutes
    
    console.log('[ForgotPassword] Generated OTP for user:', user.email);
    console.log('[ForgotPassword] OTP:', otp);
    console.log('[ForgotPassword] OTP expires at:', new Date(otpExpires));
    
    // Save OTP to user
    user.passwordResetOTP = otp;
    user.passwordResetOTPExpires = otpExpires;
    await user.save();
    
    console.log('[ForgotPassword] OTP saved to database for user:', user.email);
    
    // Send OTP email using SendGrid
    const msg = {
      to: user.email,
      from: process.env.MAIL_FROM,
      subject: 'Password Reset OTP - AdvocateUs',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Verification</h2>
          <p>You have requested to reset your password. Please use the following OTP to verify your request:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; display: inline-block;">
              <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
            </div>
          </div>
          <p style="color: #666; font-size: 14px;">This OTP will expire in 5 minutes.</p>
          <p style="color: #666; font-size: 14px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">This is an automated message from AdvocateUs.</p>
        </div>
      `
    };
    
    console.log('[ForgotPassword] Attempting to send OTP email via SendGrid...');
    console.log('[ForgotPassword] Email details:', {
      to: user.email,
      from: process.env.MAIL_FROM,
      subject: 'Password Reset OTP - AdvocateUs'
    });
    
    try {
      await sgMail.send(msg);
      console.log('[ForgotPassword] OTP email sent via SendGrid to:', user.email);
      
      // Log successful OTP request
      await logPasswordResetAudit(user.email, 'otp_requested', true, req, 'OTP sent successfully');
      
      res.status(200).json({ 
        message: 'OTP sent to your email. Please check your inbox and enter the OTP to proceed.',
        requiresOTP: true
      });
    } catch (sendGridError) {
      console.error('[ForgotPassword] SendGrid error details:', {
        message: sendGridError.message,
        code: sendGridError.code,
        response: sendGridError.response?.body,
        statusCode: sendGridError.response?.statusCode || sendGridError.code
      });
      
      // Log failed OTP request
      await logPasswordResetAudit(user.email, 'otp_requested', false, req, `SendGrid error: ${sendGridError.message}`);
      
      // Log the full error response for debugging
      if (sendGridError.response?.body) {
        console.error('[ForgotPassword] SendGrid response body:', JSON.stringify(sendGridError.response.body, null, 2));
      }
      
      // Handle specific SendGrid errors
      if (sendGridError.code === 403 || sendGridError.response?.statusCode === 403) {
        console.error('[ForgotPassword] SendGrid 403 Forbidden - Check API key and sender verification');
        return res.status(500).json({ 
          message: 'Email service configuration error. Please contact support.',
          error: 'SendGrid authentication failed - Check API key and sender verification'
        });
      }
      
      if (sendGridError.code === 400 || sendGridError.response?.statusCode === 400) {
        console.error('[ForgotPassword] SendGrid 400 Bad Request - Check email format and sender verification');
        return res.status(500).json({ 
          message: 'Email format error. Please contact support.',
          error: 'SendGrid validation failed - Check sender email verification'
        });
      }
      
      throw sendGridError; // Re-throw for general error handling
    }
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error during password reset request.', error: err.message, stack: err.stack });
  }
});

// Verify OTP and send password reset link
router.post('/verify-otp', passwordResetLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      // Log failed OTP verification for non-existent user
      await logPasswordResetAudit(email, 'otp_failed', false, req, 'User not found');
      return res.status(404).json({ message: 'User not found.' });
    }
    
    // Check if OTP attempts are locked
    if (user.otpLockedUntil && user.otpLockedUntil > new Date()) {
      const lockoutTime = Math.ceil((user.otpLockedUntil - new Date()) / 1000 / 60);
      console.log('❌ OTP attempts locked for user:', email, 'Lockout time remaining:', lockoutTime, 'minutes');
      
      // Log failed OTP verification due to lockout
      await logPasswordResetAudit(user.email, 'otp_failed', false, req, `OTP attempts locked for ${lockoutTime} minutes`);
      
      return res.status(423).json({ 
        message: `Too many failed OTP attempts. Please try again in ${lockoutTime} minutes.`,
        lockoutTime: lockoutTime
      });
    }
    
    // Check if OTP matches and is not expired
    if (user.passwordResetOTP !== otp || user.passwordResetOTPExpires < Date.now()) {
      console.log('❌ Invalid or expired OTP for user:', email);
      
      // Log failed OTP verification
      await logPasswordResetAudit(user.email, 'otp_failed', false, req, 'Invalid or expired OTP');
      
      // Increment failed OTP attempts
      user.failedOTPAttempts = (user.failedOTPAttempts || 0) + 1;
      
      // Lock OTP attempts after 3 failed attempts for 10 minutes
      if (user.failedOTPAttempts >= 3) {
        user.otpLockedUntil = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        console.log('🔒 OTP attempts locked for user:', email, 'until:', user.otpLockedUntil);
        await user.save();
        
        return res.status(423).json({ 
          message: 'Too many failed OTP attempts. Please try again in 10 minutes.',
          lockoutTime: 10
        });
      }
      
      await user.save();
      
      const remainingAttempts = 3 - user.failedOTPAttempts;
      return res.status(400).json({ 
        message: `Invalid or expired OTP. ${remainingAttempts} attempts remaining before lockout.`,
        remainingAttempts: remainingAttempts
      });
    }
    
    // Reset failed OTP attempts on successful verification
    if (user.failedOTPAttempts > 0) {
      user.failedOTPAttempts = 0;
      user.otpLockedUntil = undefined;
      console.log('✅ Reset failed OTP attempts for user:', email);
    }
    
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const passwordResetExpires = Date.now() + 3600000; // 1 hour
    
    console.log('[VerifyOTP] Generated reset token for user:', user.email);
    console.log('[VerifyOTP] Reset token (first 10 chars):', resetToken.substring(0, 10) + '...');
    console.log('[VerifyOTP] Hashed token (first 10 chars):', passwordResetToken.substring(0, 10) + '...');
    console.log('[VerifyOTP] Token expires at:', new Date(passwordResetExpires));
    
    // Save reset token and clear OTP
    user.passwordResetToken = passwordResetToken;
    user.passwordResetExpires = passwordResetExpires;
    user.passwordResetOTP = undefined;
    user.passwordResetOTPExpires = undefined;
    await user.save();
    
    console.log('[VerifyOTP] Reset token saved, OTP cleared for user:', user.email);
    console.log('[VerifyOTP] Saved token in DB (first 10 chars):', user.passwordResetToken.substring(0, 10) + '...');
    
    // Construct reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    console.log('[VerifyOTP] Reset URL:', resetUrl);
    
    // Send password reset email
    const msg = {
      to: user.email,
      from: process.env.MAIL_FROM,
      subject: 'Password Reset Link - AdvocateUs',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Link</h2>
          <p>Your OTP has been verified successfully. Please click the button below to reset your password:</p>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
          </div>
          <p><strong>Reset Link:</strong> <a href="${resetUrl}">${resetUrl}</a></p>
          <p style="color: #666; font-size: 14px;">This link will expire in 24 hours.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">This is an automated message from AdvocateUs.</p>
        </div>
      `
    };
    
    console.log('[VerifyOTP] Sending password reset email...');
    
    try {
      await sgMail.send(msg);
      console.log('[VerifyOTP] Password reset email sent via SendGrid to:', user.email);
      
      // Log successful OTP verification
      await logPasswordResetAudit(user.email, 'otp_verified', true, req, 'OTP verified and reset link sent');
      
      res.status(200).json({ 
        message: 'OTP verified successfully. Password reset link has been sent to your email.',
        resetToken: resetToken // Include token for frontend if needed
      });
    } catch (sendGridError) {
      console.error('[VerifyOTP] SendGrid error:', sendGridError);
      
      // Log failed OTP verification due to email error
      await logPasswordResetAudit(user.email, 'otp_verified', false, req, `SendGrid error: ${sendGridError.message}`);
      
      res.status(500).json({ 
        message: 'Error sending password reset email. Please try again.',
        error: 'Email delivery failed'
      });
    }
  } catch (err) {
    console.error('[VerifyOTP] Error:', err);
    res.status(500).json({ message: 'Server error during OTP verification.' });
  }
});

// Reset password route
router.post('/reset-password', passwordResetLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    
    console.log('[ResetPassword] Received request:', { 
      token: token ? 'PRESENT' : 'MISSING', 
      password: password ? 'PRESENT' : 'MISSING',
      tokenLength: token ? token.length : 0,
      tokenFirst10: token ? token.substring(0, 10) + '...' : 'N/A'
    });
    
    if (!token || !password) {
      console.log('[ResetPassword] Missing token or password');
      return res.status(400).json({ message: 'Token and password are required.' });
    }

    // Hash the token to match the stored hashed token
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    console.log('[ResetPassword] Hashed token:', hashedToken.substring(0, 10) + '...');

    // First, let's check if any users have reset tokens at all
    const usersWithResetTokens = await User.find({
      passwordResetToken: { $exists: true, $ne: null }
    }).select('email passwordResetToken passwordResetExpires');
    
    console.log('[ResetPassword] Users with reset tokens:', usersWithResetTokens.length);
    usersWithResetTokens.forEach(user => {
      console.log('[ResetPassword] User with reset token:', {
        email: user.email,
        hasToken: !!user.passwordResetToken,
        tokenStartsWith: user.passwordResetToken ? user.passwordResetToken.substring(0, 10) + '...' : 'NONE',
        expiresAt: user.passwordResetExpires ? new Date(user.passwordResetExpires) : 'NONE',
        isExpired: user.passwordResetExpires ? user.passwordResetExpires < Date.now() : true
      });
    });

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    console.log('[ResetPassword] User found:', user ? { 
      id: user._id, 
      email: user.email,
      hasResetToken: !!user.passwordResetToken,
      tokenStartsWith: user.passwordResetToken ? user.passwordResetToken.substring(0, 10) + '...' : 'NONE',
      expiresAt: user.passwordResetExpires ? new Date(user.passwordResetExpires) : 'NONE'
    } : 'NOT_FOUND');

    if (!user) {
      console.log('[ResetPassword] Invalid or expired token');
      
      // Log failed password reset attempt
      await logPasswordResetAudit('unknown', 'reset_failed', false, req, 'Invalid or expired reset token');
      
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    console.log('[ResetPassword] Updating password for user:', user.email);
    
    // Update password (will be hashed by pre-save middleware)
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    console.log('[ResetPassword] Password updated successfully for user:', user.email);
    
    // Log successful password reset
    await logPasswordResetAudit(user.email, 'password_reset', true, req, 'Password reset completed successfully');
    
    res.json({ message: 'Password reset successful. You can now log in with your new password.' });
  } catch (err) {
    console.error('[ResetPassword] Error:', err);
    
    // Log failed password reset attempt
    await logPasswordResetAudit('unknown', 'reset_failed', false, req, `Server error: ${err.message}`);
    
    res.status(500).json({ message: 'Server error during password reset.' });
  }
});

// Protect routes middleware (uses verifyToken)
router.use(verifyToken);

// Get current user profile (protected route)
router.get('/me', async (req, res) => {
  try {
    console.log('=== /me ENDPOINT DEBUG ===');
    console.log('User ID from token:', req.user._id);
    
    // User is available on req.user from verifyToken middleware
    // Fetch fresh user data from DB if needed, excluding password
    let user = await User.findById(req.user._id).select('-password');

    if (!user) {
      console.log('❌ User not found');
      return res.status(404).json({ message: 'User not found.' });
    }

    console.log('✅ User found:', {
      _id: user._id,
      role: user.role,
      firmId: user.firmId,
      firstName: user.firstName,
      lastName: user.lastName
    });

    // If user is an employee and has a firmId, populate the firm information
    if (user.role === 'employee' && user.firmId) {
      console.log('🔄 User is employee with firmId, fetching firm data for:', user.firmId);
      const firm = await Firm.findById(user.firmId).select('firmName firstName lastName');
      
      if (firm) {
        console.log('✅ Firm found:', {
          _id: firm._id,
          firmName: firm.firmName,
          firstName: firm.firstName,
          lastName: firm.lastName
        });
        user = user.toObject(); // Convert Mongoose document to plain JavaScript object
        user.firmId = {
          _id: firm._id,
          firmName: firm.firmName,
          firstName: firm.firstName,
          lastName: firm.lastName
        };
        console.log('✅ Updated user.firmId with firm data:', user.firmId);
      } else {
        console.log('❌ Firm not found for ID:', user.firmId);
      }
    } else {
      console.log('ℹ️ User is not employee or has no firmId. Role:', user.role, 'firmId:', user.firmId);
    }

    console.log('📤 Sending user data:', {
      _id: user._id,
      role: user.role,
      firmId: user.firmId,
      firstName: user.firstName,
      lastName: user.lastName
    });
    console.log('=== END /me DEBUG ===');
    
    res.json({ user });
  } catch (err) {
    console.error('❌ Get user profile error:', err);
    res.status(500).json({ message: 'Server error fetching user profile.' });
  }
});

// Update user profile (protected route)
router.patch('/me', upload.single('profilePic'), async (req, res) => {
  try {
    const userId = req.user._id; // Changed from req.user.id to req.user._id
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

    // First, get the user to determine their role
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Use the appropriate model based on role for updates
    let user;
    if (existingUser.role === 'client') {
      user = await Client.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    } else if (existingUser.role === 'lawyer') {
      user = await Lawyer.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    } else if (existingUser.role === 'firm') {
      user = await Firm.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    } else {
      // For other roles, use the base User model
      user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    }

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

router.get('/verify-email/:token', verifyEmailToken); // NEW route

// Admin endpoints for password reset audit logs
router.get('/admin/audit-logs', verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    
    const { limit = 100, email } = req.query;
    
    let auditLogs;
    if (email) {
      // Get audit logs for specific user
      auditLogs = await getPasswordResetAuditLog(email);
    } else {
      // Get recent audit logs for all users
      auditLogs = await getRecentPasswordResetAudits(parseInt(limit));
    }
    
    res.json({
      success: true,
      count: auditLogs.length,
      auditLogs
    });
  } catch (err) {
    console.error('[Admin] Error fetching audit logs:', err);
    res.status(500).json({ message: 'Server error fetching audit logs.' });
  }
});

// Get audit logs for current user (if they have permission)
router.get('/my-audit-logs', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    const auditLogs = user.passwordResetAuditLog || [];
    
    res.json({
      success: true,
      count: auditLogs.length,
      auditLogs: auditLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    });
  } catch (err) {
    console.error('[User] Error fetching personal audit logs:', err);
    res.status(500).json({ message: 'Server error fetching audit logs.' });
  }
});

// Debug endpoint to check reset tokens in database
router.get('/debug/reset-tokens', async (req, res) => {
  try {
    const usersWithTokens = await User.find({
      passwordResetToken: { $exists: true, $ne: null }
    }).select('email passwordResetToken passwordResetExpires');
    
    const debugInfo = usersWithTokens.map(user => ({
      email: user.email,
      hasToken: !!user.passwordResetToken,
      tokenStartsWith: user.passwordResetToken ? user.passwordResetToken.substring(0, 10) + '...' : 'NONE',
      expiresAt: user.passwordResetExpires ? new Date(user.passwordResetExpires) : 'NONE',
      isExpired: user.passwordResetExpires ? user.passwordResetExpires < Date.now() : true,
      timeUntilExpiry: user.passwordResetExpires ? Math.floor((user.passwordResetExpires - Date.now()) / 1000 / 60) : 'N/A'
    }));
    
    res.json({
      success: true,
      count: usersWithTokens.length,
      users: debugInfo
    });
  } catch (err) {
    console.error('[Debug] Error checking reset tokens:', err);
    res.status(500).json({ message: 'Error checking reset tokens', error: err.message });
  }
});

export default router; 