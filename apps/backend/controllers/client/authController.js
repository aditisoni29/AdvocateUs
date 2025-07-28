import jwt from 'jsonwebtoken'; // ← make sure this is already imported
import crypto from 'crypto'; // ✅ ADDED: for generating verification token
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import sendEmail from '../../utils/sendEmail.js'; // ✅ ADDED: email utility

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

    // ✅ GENERATE VERIFICATION TOKEN
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = Date.now() + 60 * 60 * 1000; // optional: 1 hour expiry

    await user.save();

    // ✅ SEND VERIFICATION EMAIL
    const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
    const message = `
      <h3>Verify your email address</h3>
      <p>Please click the following link to verify your email:</p>
      <a href="${verifyUrl}" target="_blank">${verifyUrl}</a>
      <p>This link will expire in 1 hour.</p>
    `;

    await sendEmail({
      to: user.email,
      subject: 'Email Verification - AdvocateUs',
      html: message,
    });

    const token = jwt.sign(
      { _id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Signup successful. Please verify your email.',
      token,
      user: { ...user.toJSON(), password: undefined }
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
    res.status(500).json({ message: 'Server error during signup.', error: err.message, stack: err.stack });
  }
};

export const verifyEmail = async (req, res) => {
  const { token, email } = req.query;

  if (!token || !email) {
    return res.status(400).json({ error: 'Invalid or missing token/email' });
  }

  try {
    const user = await User.findOne({
      email,
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification link' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    res.status(200).json({ message: 'Email successfully verified' });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Server error during email verification' });
  }
};