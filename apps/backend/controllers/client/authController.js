import crypto from 'crypto';
import User from '../../models/user.js';
import Client from '../../models/user/Client.js';
import Lawyer from '../../models/user/Lawyer.js';
import Firm from '../../models/user/Firm.js';
import sendEmail from '../../utils/sendEmail.js';



export const register = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Email already exists' });

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = Date.now() + 1000 * 60 * 60 * 24; // 24 hrs

    const newUser = new User({
      email,
      password,
      role,
      verificationToken,
      verificationTokenExpires,
    });

    await newUser.save();
    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({ message: 'Registration successful. Please verify your email.' });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
};

export const verifyEmail = async (req, res) => {
  const { token } = req.params;

  try {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

    user.emailVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;

    await user.save();

    res.status(200).json({ message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Email verification failed', error: err.message });
  }
};


// Dummy login/logout/getProfile/listAllUsers (replace with real logic)
export const login = async (req, res) => {
  res.status(200).json({ message: 'Login successful' });
};

export const logout = async (req, res) => {
  res.status(200).json({ message: 'Logout successful' });
};

export const getProfile = async (req, res) => {
  res.status(200).json({ user: req.user });
};

export const listAllUsers = async (req, res) => {
  const users = await User.find({});
  res.status(200).json(users);
};
