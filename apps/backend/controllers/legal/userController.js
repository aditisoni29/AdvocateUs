import User from "../models/User.js";
import { registerUser, loginUser } from "../services/authService.js";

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