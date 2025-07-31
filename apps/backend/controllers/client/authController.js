import jwt from 'jsonwebtoken';
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import { sendVerificationEmail } from '../../utils/sendVerificationEmail.js'; // ✅ add this

export const signup = async (req, res) => {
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
    } else if (userType === 'lawyer') {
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
        avatar: req.file?.filename || '',
        idProof: req.file ? req.file.filename : undefined
      });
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

   if (req.file?.filename) {
  const avatarPath = `/uploads/idproofs/${req.file.filename}`;
  user.avatar = avatarPath;
}
await user.save();
 

    // ✅ Send verification email
    await sendVerificationEmail(user);

    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { ...user.toJSON(), password: undefined },
      message: 'Signup successful. Please verify your email.'
    });

  } catch (err) {
    console.error('Signup error:', err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Maximum size is 5MB.' });
    }
    res.status(500).json({ message: 'Server error during signup.', error: err.message });
  }
};

export const verifyEmailToken = async (req, res) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isEmailVerified)
      return res.status(400).json({ message: 'Email already verified' });

    user.isEmailVerified = true;
    await user.save();

    res.status(200).json({ message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Invalid or expired token' });
  }
};
