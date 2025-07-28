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
import sendEmail from '../../utils/sendEmail.js';
import { verifyEmail } from '../../controllers/client/authController.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '../uploads');

const googleClient = new OAuth2Client('993870144333-2po21j6mpn0vqnp84vmfgiujvekbkhon.apps.googleusercontent.com');
 const baseUrl = process.env.CLIENT_URL || process.env.BASE_URL || 'http://localhost:3000';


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

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

router.get('/verify-email', verifyEmail);

router.get('/check-verification', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ verified: false });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ verified: false });

  return res.json({ verified: user.isVerified });
});


// Verify token route (using MongoDB)
router.get('/verify', verifyToken, async (req, res) => {
  try {
    // Find user by ID in MongoDB
    const user = await User.findById(req.user._id).select('-password'); // Exclude password
    
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ user });
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(500).json({ message: 'Server error during token verification.' });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Auth service is running.' });
});

// CSRF Token endpoint - no CSRF protection needed for this endpoint
const csrfProtection = csrf({ cookie: { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600 } });
router.get('/csrf-token', csrfProtection, (req, res) => {
  res.json({ token: req.csrfToken() });
});

router.post('/signup', upload.single('idProof'), async (req, res) => {
  console.log('=== SIGNUP ROUTE HIT ===');
  console.log('Request body:', req.body);
  console.log('Request file:', req.file);

  try {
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
      console.log('Client signup request body:', {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        password: req.body.password ? '[HIDDEN]' : 'MISSING',
        userType: req.body.userType
      });

      if (!req.body.name || !req.body.email || !req.body.phone || !req.body.password) {
        console.log('Validation failed - missing fields:', {
          name: !req.body.name,
          email: !req.body.email,
          phone: !req.body.phone,
          password: !req.body.password
        });
        return res.status(400).json({ message: 'All required fields are missing for client.' });
      }

      const cleanPhone = req.body.phone.replace(/\D/g, '');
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

    // ✅ ADD EMAIL VERIFICATION TOKEN
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(verificationToken).digest('hex');

    user.isVerified = false;
    user.verificationToken = hashedToken;
    user.verificationTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour

    await user.save();

    // ✅ SEND EMAIL VERIFICATION LINK
    const verificationUrl = `${baseUrl}/verify-email?token=${verificationToken}&email=${user.email}`;


 
const verifyUrl = `${baseUrl}/verify-email?token=${verificationToken}&email=${user.email}`;



    const message = `
      <h2>Welcome to AdvocateUs!</h2>
      <p>Please click the link below to verify your email:</p>
      <a href="${verificationUrl}" target="_blank">${verificationUrl}</a>
    `;

    await sendEmail({
      to: user.email,
      subject: 'Verify your AdvocateUs account',
      html: message
    });

    return res.status(201).json({
      message: 'Signup successful. Please check your email to verify your account.',
      email: user.email,
      role: user.role
    });
  } catch (err) {
    console.error('Signup error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 11000) {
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

    console.log('[LOGIN DEBUG] Attempting login for email:', email);

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    console.log('[LOGIN DEBUG] User found:', user ? 'Yes' : 'No');
    if (user) {
      console.log('[LOGIN DEBUG] User role:', user.role);
      console.log('[LOGIN DEBUG] User email:', user.email);
      console.log('[LOGIN DEBUG] Password hash exists:', !!user.password);
      console.log('[LOGIN DEBUG] Password hash starts with $2b$:', user.password ? user.password.startsWith('$2b$') : 'No password');
    }

    if (!user) {
      console.log('[LOGIN DEBUG] User not found in database');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Compare password using the method defined in the User model
    console.log('[LOGIN DEBUG] Attempting password comparison...');
    const isMatch = await user.comparePassword(password);
    console.log('[LOGIN DEBUG] Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('[LOGIN DEBUG] Password does not match');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    
    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { ...user.toJSON(), password: undefined } // Return user object without password
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login.', error: err.message, stack: err.stack });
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

    // Generate JWT token
    const authToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role }, // Use MongoDB _id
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
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Password reset token storage (in production, use Redis or a database)
const passwordResetTokens = new Map();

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
    const passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    const passwordResetExpires = Date.now() + 3600000; // 1 hour

    user.passwordResetToken = passwordResetToken;
    user.passwordResetExpires = passwordResetExpires;
    await user.save();

    // In a real application, you would send an email here
    // For now, we'll just log the token
    console.log(`Password Reset Token (for email: ${email}): ${resetToken}`);

    // Construct reset URL (replace with your frontend URL)
    const resetUrl = `${req.protocol}://${req.get('host')}/reset-password/${resetToken}`;
    console.log(`Password Reset URL: ${resetUrl}`);

    // TODO: Implement email sending using Nodemailer
    // Example (requires nodemailer setup and configuration in .env):
    // const transporter = nodemailer.createTransport({...});
    // const mailOptions = {
    //   from: 'your-email@example.com',
    //   to: user.email,
    //   subject: 'Password Reset Request',
    //   text: `You are receiving this email because you (or someone else) has requested the reset of a password.
    // Please click on the following link, or paste this into your browser to complete the process:
    //
    // ${resetUrl}
    //
    // If you did not request this, please ignore this email and your password will remain unchanged.`;
    // };
    // await transporter.sendMail(mailOptions);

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

    if (!token || !password) {
      return res.status(400).json({ message: 'Token and new password are required.' });
    }

    // Validate token
    const tokenData = passwordResetTokens.get(token);
    if (!tokenData || tokenData.expiry < Date.now()) {
      passwordResetTokens.delete(token);
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    // Password strength validation
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const users = await User.find();
    const userIndex = users.findIndex(u => u.passwordResetToken === tokenData.token);

    if (userIndex === -1) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Update password
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.findByIdAndUpdate(users[userIndex]._id, {
      password: hashedPassword,
      passwordResetToken: undefined,
      passwordResetExpires: undefined
    });

    // Remove used token
    passwordResetTokens.delete(token);

    res.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    console.error('Password reset error:', err);
    res.status(500).json({ message: 'Error resetting password.', error: err.message, stack: err.stack });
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

export default router; 