// utils/verifySocketJwt.js
import jwt from "jsonwebtoken";
import User from "../models/user.js";

export async function verifySocketJwt(token) {
  if (!token) throw new Error("Unauthorized: No token provided");
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error("Invalid or expired token");
  }
  const user = await User.findById(payload._id).select("-password -refreshToken");
  if (!user) throw new Error("User not found");
  return user;
}
