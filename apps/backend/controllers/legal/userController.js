import User from "../../models/user.js";
import { loginUser, registerUser } from "../../services/authService.js";

// Register new user
export const register = async (req, res) => {
  try {
    const token = await registerUser(req.body);
    res.status(201).json({ token });
  } catch (err) {
    res.status(400).json({ error: "Registration failed" });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const token = await loginUser(req.body.email, req.body.password);
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: "Invalid credentials" });
  }
};

// Update user permissions
export const updateUserRole = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: "Failed to update user role" });
  }
};

// Find users by email and role (for chat functionality)
export const findUsersByEmailAndRole = async (req, res) => {
  try {
    const { email, role } = req.query;
    const query = {};
    
    if (email) query.email = email;
    if (role) query.role = role;
    
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error finding users:', error);
    res.status(500).json({ message: 'Failed to find users' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error getting user by ID:', error);
    res.status(500).json({ message: 'Failed to get user' });
  }
};