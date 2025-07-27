import crypto from 'crypto';
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import sendEmail from '../../utils/sendEmail.js';

// ----------- SIGNUP ----------
export const signup = async (req, res) => {
  try {
    const { userType } = req.body;
    let user;

    // ---------- CLIENT ----------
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

    // ---------- LAWYER ----------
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

    // ---------- FIRM ----------
    } else if (userType === 'firm') {
      if (!req.body.fullName || !req.body.email || !req.body.phone || !req.body.password || !req.body.firmName || !req.body.firmAddress || !req.body.regNumber || !req.body.cityState || !req.body.barId || !req.body.years || !req.body.specialization) {
        return res.status(400).json({ message: 'All required fields are missing for law firm.' });
      }

      const nameParts = req.body.fullName.trim().split(' ');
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

    // ---------- INVALID TYPE ----------
    } else {
      return res.status(400).json({ message: 'Invalid user type.' });
    }

    // --------- EMAIL VERIFICATION SETUP ---------
    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    user.verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    user.isEmailVerified = false;

    await user.save();

    const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
    const emailHtml = `
      <h3>Verify Your Email</h3>
      <p>Hello,</p>
      <p>Thanks for signing up. Please click the link below to verify your email:</p>
      <a href="${verificationUrl}">${verificationUrl}</a>
      <p>This link will expire in 24 hours.</p>
    `;

    await sendEmail(user.email, 'Verify your email address', emailHtml);

    res.status(201).json({
      message: 'Signup successful. Please check your email to verify your account.'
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

// ----------- EMAIL VERIFY ----------
export const verifyEmail = async (req, res) => {
  const { token } = req.query;

  try {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    user.isEmailVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;

    await user.save();

    res.status(200).json({ message: 'Email verified successfully. You can now log in.' });

  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).json({ message: 'Error verifying email.' });
  }
};
