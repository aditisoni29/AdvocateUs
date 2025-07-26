import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const SECRET_KEY = process.env.JWT_SECRET;

// Register a new user (Owner/Admin/Lawyer)
export const registerUser = async (userData) => {
  if (!SECRET_KEY) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  userData.password = await bcrypt.hash(userData.password, 10);
  const user = await User.create(userData);
  return jwt.sign({ id: user._id, role: user.role, lawFirm: user.lawFirm }, SECRET_KEY, { expiresIn: "24h" });
};

// Login User
export const loginUser = async (email, password) => {
  if (!SECRET_KEY) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  const user = await User.findOne({ email });
  if (!user || !await bcrypt.compare(password, user.password)) throw new Error("Invalid credentials");

  return jwt.sign({ id: user._id, role: user.role, lawFirm: user.lawFirm }, SECRET_KEY, { expiresIn: "24h" });
};

// Verify JWT Token
export const verifyToken = (token) => {
  if (!SECRET_KEY) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (err) {
    throw new Error("Invalid token");
  }
};