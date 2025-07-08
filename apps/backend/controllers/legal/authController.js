// controllers/authController.js

import User from '../../models/user.js';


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
    // Multer-S3 stores the uploaded avatar URL here:
    const avatarUrl = req.file?.location || null;

    const {
      firstName, 
      lastName, 
      email, 
      password, 
      userType, 
      contact_phone,
      // Additional fields for different user types
      barNumber,
      yearsOfExperience,
      practiceAreas,
      specialties,
      firmName,
      firmSize,
      firmStructure,
      foundedYear,
      jurisdictions,
      mainOfficeLocation,
      firmDescription,
      billingInfo,
      adminBarNumber,
      adminPosition,
      adminEmail,
      bio,
    } = req.body;

    // Map client fields if userType is client
    let _firstName = firstName, _lastName = lastName, _contact_phone = contact_phone, _name = null, _phone = null;
    if (userType === 'client') {
      // If firstName/lastName/contact_phone are missing, use name and phone
      if ((!firstName || !lastName) && req.body.name) {
        const nameParts = req.body.name.trim().split(' ');
        _firstName = nameParts[0];
        _lastName = nameParts.slice(1).join(' ') || '';
      }
      if (!contact_phone && req.body.phone) {
        _contact_phone = req.body.phone;
      }
      // Sanitize phone: extract last 10 digits
      let rawPhone = req.body.phone || _contact_phone || '';
      let digits = rawPhone.replace(/\D/g, '');
      let last10 = digits.slice(-10);
      _name = req.body.name ? req.body.name.trim() : `${_firstName} ${_lastName}`;
      _phone = last10;
    }

    // Validate required input
    const validation = validateInput({ 
      firstName: _firstName, 
      lastName: _lastName, 
      email, 
      password, 
      userType, 
      contact_phone: _contact_phone,
      // Add for client
      ...(userType === 'client' ? { name: _name, phone: _phone } : {})
    }, ['firstName', 'lastName', 'email', 'password', 'userType', 'contact_phone', ...(userType === 'client' ? ['name', 'phone'] : [])]);
    
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Validate user type
    const validUserTypes = ['client', 'attorney', 'firm', 'admin'];
    if (!validUserTypes.includes(userType)) {
      return res.status(400).json({ error: 'Invalid user type' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Map userType to role for backward compatibility
    let role = 'client';
    if (userType === 'attorney' || userType === 'admin') {
      role = 'lawyer';
    } else if (userType === 'firm') {
      role = 'admin';
    }

    // Create user object based on user type
    const userData = {
      firstName: _firstName ? _firstName.trim() : undefined,
      lastName:  _lastName ? _lastName.trim() : undefined,
      email:     email.trim().toLowerCase(),
      password:  password.trim(),
      userType,
      role,
      contact_phone: _contact_phone ? _contact_phone.trim() : undefined,
      bio,
      avatar:         avatarUrl
    };

    // For clients, also set 'name' and 'phone' fields for the User model
    if (userType === 'client') {
      userData.name = _name;
      userData.phone = _phone;
    }

    // Save idProof document if uploaded
    if (req.file && req.file.location) {
      userData.idProof = req.file.location;
    }

    // Add type-specific fields
    if (userType === 'attorney') {
      if (barNumber)         userData.barNumber         = barNumber;
      if (yearsOfExperience) userData.yearsOfExperience = yearsOfExperience;
      if (practiceAreas)     userData.practiceAreas     = practiceAreas;
      if (specialties)       userData.specialties       = specialties;
    } else if (userType === 'firm') {
      if (firmName)           userData.firmName           = firmName;
      if (firmSize)           userData.firmSize           = firmSize;
      if (firmStructure)      userData.firmStructure      = firmStructure;
      if (foundedYear)        userData.foundedYear        = foundedYear;
      if (jurisdictions)      userData.jurisdictions      = jurisdictions;
      if (mainOfficeLocation) userData.mainOfficeLocation = mainOfficeLocation;
      if (firmDescription)    userData.firmDescription    = firmDescription;
      if (billingInfo)        userData.billingInfo        = billingInfo;
      if (specialties)        userData.specialties        = specialties;
    } else if (userType === 'admin') {
      if (adminBarNumber) userData.adminBarNumber = adminBarNumber;
      if (adminPosition)  userData.adminPosition  = adminPosition;
      if (adminEmail)     userData.adminEmail     = adminEmail;
      if (firmName)       userData.firmName       = firmName;
      if (firmSize)       userData.firmSize       = firmSize;
      if (specialties)    userData.specialties    = specialties;
    }

    // Create new user
    const user = new User(userData);
    console.log('[Register] About to save user:', user);
    try {
      await user.save();
      console.log('[Register] User saved successfully:', user._id);
    } catch (saveErr) {
      console.error('[Register] Error saving user:', saveErr);
      return res.status(500).json({ error: 'Failed to save user', details: saveErr.message });
    }

    // Generate tokens
    const accessToken  = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Build response object including employeeId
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
    if (userType === 'attorney') {
      userResponse.barNumber         = user.barNumber;
      userResponse.yearsOfExperience = user.yearsOfExperience;
      userResponse.practiceAreas     = user.practiceAreas;
      userResponse.specialties       = user.specialties;
    } else if (userType === 'firm') {
      userResponse.firmName           = user.firmName;
      userResponse.firmSize           = user.firmSize;
      userResponse.firmStructure      = user.firmStructure;
      userResponse.foundedYear        = user.foundedYear;
      userResponse.jurisdictions      = user.jurisdictions;
      userResponse.mainOfficeLocation = user.mainOfficeLocation;
      userResponse.firmDescription    = user.firmDescription;
      userResponse.billingInfo        = user.billingInfo;
      userResponse.specialties        = user.specialties;
    } else if (userType === 'admin') {
      userResponse.adminBarNumber = user.adminBarNumber;
      userResponse.adminPosition  = user.adminPosition;
      userResponse.adminEmail     = user.adminEmail;
      userResponse.firmName       = user.firmName;
      userResponse.firmSize       = user.firmSize;
      userResponse.specialties    = user.specialties;
    }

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
    const accessToken  = user.generateAccessToken();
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
