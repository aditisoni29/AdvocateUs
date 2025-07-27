// controllers/authController.js

import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import sendEmail from '../../utils/sendEmail.js';


// Input validation helper
const validateInput = (data, requiredFields) => {
  for (const field of requiredFields) {
    if (!data[field] || typeof data[field] !== 'string' || data[field].trim() === '') {
      return { isValid: false, error: `${field} is required and must be a non-empty string` };
    }
  }
  return { isValid: true };
};

// Register new user
export const register = async (req, res) => {
  try {
    const { userType } = req.body;
    let user;

    if (userType === 'client') {
      if (!(req.body.fullName || req.body.name) || !req.body.email || !req.body.phone || !req.body.password) {
        return res.status(400).json({ message: 'All required fields are missing for client.' });
      }
      user = new Client({
        email: req.body.email,
        password: req.body.password,
        role: 'client',
        name: req.body.fullName || req.body.name,
        phone: req.body.phone,
        idProof: req.file ? req.file.filename : undefined
      });
    } else if (userType === 'attorney' || userType === 'lawyer') {
      if (!req.body.firstName || !req.body.lastName || !req.body.phone || !req.body.email || !req.body.password || !req.body.barId || !req.body.years || !req.body.specialization) {
        return res.status(400).json({ message: 'All required fields are missing for lawyer.' });
      }
      user = new Lawyer({
        email: req.body.email,
        password: req.body.password,
        role: 'lawyer',
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        contact_phone: req.body.phone,
        barNumber: req.body.barId,
        yearsOfExperience: req.body.years,
        specialties: [req.body.specialization],
        idProof: req.file ? req.file.filename : undefined
      });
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

    // Generate tokens
    // Generate email verification token
const token = crypto.randomBytes(32).toString('hex');
user.emailVerificationToken = token;
user.emailVerificationExpires = Date.now() + 3600000; // 1 hour
await user.save({ validateBeforeSave: false });

// Send email with verification link
const verifyUrl = `${process.env.BASE_URL}/auth/verify-email/${token}`;
const html = `
  <p>Hello ${user.firstName || user.name || user.email},</p>
  <p>Please verify your email by clicking the link below:</p>
  <a href="${verifyUrl}">${verifyUrl}</a>
  <p>This link will expire in 1 hour.</p>
`;

await sendEmail({
  to: user.email,
  subject: 'Verify your email - AdvocateUs',
  html
});

// Generate tokens
const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object
    const userResponse = {
      _id:           user._id,
      email:         user.email,
      role:          user.role,
      contact_phone: user.contact_phone,
      createdAt:     user.createdAt,
      // Add more fields as needed
    };

    res.status(201).json({
      message:      'User registered successfully',
      user:         userResponse,
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed', details: err.message });
  }
};

// Login user and issue JWT
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    const validation = validateInput({ email, password }, ['email', 'password']);
    if (!validation.isValid) {
      console.log('[Login] Input validation failed:', validation.error);
      return res.status(400).json({ error: validation.error });
    }

    // Find user by email and include password for comparison
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      console.log('[Login] User not found for email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active and not deleted
    if (!user.isActive || user.isDeleted) {
      console.log('[Login] Account deactivated or deleted for user:', user.email);
      return res.status(401).json({ error: 'Account is deactivated or deleted' });
    }

    // Compare password
    const isMatch = await user.comparePassword(password.trim());
    if (!isMatch) {
      console.log('[Login] Password mismatch for user:', user.email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('[Login] User authenticated successfully:', user.email);

    // Generate tokens
   // Generate email verification token
const token = crypto.randomBytes(32).toString('hex');
user.emailVerificationToken = token;
user.emailVerificationExpires = Date.now() + 3600000; // 1 hour
await user.save({ validateBeforeSave: false });

// Send email with verification link
const verifyUrl = `${process.env.BASE_URL}/auth/verify-email/${token}`;
const html = `
  <p>Hello ${user.firstName || user.name || user.email},</p>
  <p>Please verify your email by clicking the link below:</p>
  <a href="${verifyUrl}">${verifyUrl}</a>
  <p>This link will expire in 1 hour.</p>
`;

await sendEmail({
  to: user.email,
  subject: 'Verify your email - AdvocateUs',
  html
});

// Generate tokens
const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response including employeeId
    const userResponse = {
      _id:           user._id,
      employeeId:    user.employeeId,
      firstName:     user.firstName,
      lastName:      user.lastName,
      fullName:      user.fullName,
      displayName:   user.displayName,
      email:         user.email,
      userType:      user.userType,
      role:          user.role,
      contact_phone: user.contact_phone,
      avatar:        user.avatar,
      bio:           user.bio,
      createdAt:     user.createdAt
    };

    // Add type-specific fields to response
    if (user.userType === 'attorney') {
      userResponse.barNumber         = user.barNumber;
      userResponse.yearsOfExperience = user.yearsOfExperience;
      userResponse.practiceAreas     = user.practiceAreas;
      userResponse.specialties       = user.specialties;
    } else if (user.userType === 'firm') {
      userResponse.firmName           = user.firmName;
      userResponse.firmSize           = user.firmSize;
      userResponse.firmStructure      = user.firmStructure;
      userResponse.foundedYear        = user.foundedYear;
      userResponse.jurisdictions      = user.jurisdictions;
      userResponse.mainOfficeLocation = user.mainOfficeLocation;
      userResponse.firmDescription    = user.firmDescription;
      userResponse.billingInfo        = user.billingInfo;
      userResponse.specialties        = user.specialties;
    } else if (user.userType === 'admin') {
      userResponse.adminBarNumber = user.adminBarNumber;
      userResponse.adminPosition  = user.adminPosition;
      userResponse.adminEmail     = user.adminEmail;
      userResponse.firmName       = user.firmName;
      userResponse.firmSize       = user.firmSize;
      userResponse.specialties    = user.specialties;
    }

    res.status(200).json({
      message:      'Login successful',
      user:         userResponse,
      accessToken:  accessToken,
      refreshToken
    });
  } catch (err) {
    console.error('[Login] Unexpected error:', err);
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
};

// Logout user
export const logout = async (req, res) => {
  try {
    // Clear refresh token from user
    await User.findByIdAndUpdate(
      req.user.id,
      { $unset: { refreshToken: 1 } },
      { new: true }
    );

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed', details: err.message });
  }
};

// Get user profile (protected route)
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Build response including employeeId
    const userResponse = {
      _id:              user._id,
      employeeId:       user.employeeId,
      firstName:        user.firstName,
      lastName:         user.lastName,
      fullName:         user.fullName,
      displayName:      user.displayName,
      email:            user.email,
      userType:         user.userType,
      role:             user.role,
      contact_phone:    user.contact_phone,
      avatar:           user.avatar,
      bio:              user.bio,
      isEmailVerified:  user.isEmailVerified,
      isActive:         user.isActive,
      createdAt:        user.createdAt,
      updatedAt:        user.updatedAt
    };

    // Add type-specific fields to response
    if (user.userType === 'attorney') {
      userResponse.barNumber         = user.barNumber;
      userResponse.yearsOfExperience = user.yearsOfExperience;
      userResponse.practiceAreas     = user.practiceAreas;
      userResponse.specialties       = user.specialties;
    } else if (user.userType === 'firm') {
      userResponse.firmName           = user.firmName;
      userResponse.firmSize           = user.firmSize;
      userResponse.firmStructure      = user.firmStructure;
      userResponse.foundedYear        = user.foundedYear;
      userResponse.jurisdictions      = user.jurisdictions;
      userResponse.mainOfficeLocation = user.mainOfficeLocation;
      userResponse.firmDescription    = user.firmDescription;
      userResponse.billingInfo        = user.billingInfo;
      userResponse.specialties        = user.specialties;
    } else if (user.userType === 'admin') {
      userResponse.adminBarNumber = user.adminBarNumber;
      userResponse.adminPosition  = user.adminPosition;
      userResponse.adminEmail     = user.adminEmail;
      userResponse.firmName       = user.firmName;
      userResponse.firmSize       = user.firmSize;
      userResponse.specialties    = user.specialties;
    }

    res.status(200).json({
      message: 'Profile retrieved successfully',
      user:    userResponse
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Failed to fetch profile', details: err.message });
  }
};

// List all users (admin only)
export const listAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken');
    
    const usersResponse = users.map(user => ({
      _id:           user._id,
      employeeId:    user.employeeId,
      firstName:     user.firstName,
      lastName:      user.lastName,
      fullName:      user.fullName,
      displayName:   user.displayName,
      email:         user.email,
      userType:      user.userType,
      role:          user.role,
      contact_phone: user.contact_phone,
      avatar:        user.avatar,
      isActive:      user.isActive,
      isDeleted:     user.isDeleted,
      createdAt:     user.createdAt
    }));

    res.status(200).json({
      message: 'Users retrieved successfully',
      users:   usersResponse,
      count:   usersResponse.length
    });
  } catch (err) {
    console.error('List users error:', err);
    res.status(500).json({ error: 'Failed to fetch users', details: err.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    if (!token) {
      return res.status(400).json({ error: 'Verification token is required.' });
    }

    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() } // ensure not expired
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification token.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({ message: 'Email verified successfully.' });
  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).json({ error: 'Email verification failed', details: err.message });
  }
};