// utils/verifySocketJwt.js
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export async function verifySocketJwt(token) {
  if (!token) {
    console.log('[verifySocketJwt] No token provided');
    throw new Error('Unauthorized: No token provided');
  }
  
  if (!process.env.JWT_SECRET) {
    console.log('[verifySocketJwt] JWT_SECRET is not set in environment variables');
    throw new Error('Server configuration error');
  }
  
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    console.log('[verifySocketJwt] JWT verification failed:', err.message);
    throw new Error('Invalid or expired token');
  }
  const user = await User.findById(payload._id).select('-password -refreshToken');
  if (!user) {
    console.log('[verifySocketJwt] User not found for _id:', payload._id);
    throw new Error('User not found');
  }
  return user;
}
