// src/middlewares/auth.middleware.js
import jwt from "jsonwebtoken";
import User from "../../models/user.js";
import { ApiError } from "../../utils/legal/ApiError.js";
import { asyncHandler } from "../../utils/legal/asyncHandler.js";


export const verifyJwt = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace(/^Bearer\s+/, "").trim();

  if (!token) {
    throw new ApiError(401, "Unauthorized: No token provided");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  const user = await User.findById(payload._id).select("-password -refreshToken");
  if (!user) {
    throw new ApiError(401, "User not found");
  }

  req.user = user;
  next();
});




export function requireAuth(req, res, next) {
  if (!req.user) {
    throw new ApiError(401, "Not authenticated");
  }
  next();
}


// export const requireRoles = (...roles) => (req, res, next) => {
//   if (!req.user) {
//     throw new ApiError(401, "Not authenticated");
//   }
//   if (!roles.includes(req.user.role)) {
//     throw new ApiError(403, "Forbidden: insufficient permissions");
//   }
//   next();
// };


export const verifyFirebaseAuth = asyncHandler(async (req, res, next) => {
  const raw = req.header("Authorization")?.replace(/^Bearer\s+/, "").trim();
  if (!raw) throw new ApiError(401, "Unauthorized: No token provided");

  // `admin` must be initialized elsewhere
  const decoded = await admin.auth().verifyIdToken(raw);
  req.user = decoded;
  next();
});
export const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    console.log("[AUTH CHECK] User not present");
    throw new ApiError(401, "Not authenticated");
  }

  console.log("[AUTH CHECK] User role:", req.user.role);
  if (!roles.includes(req.user.role)) {
    console.log("[AUTH CHECK] Forbidden - role not allowed:", req.user.role);
    throw new ApiError(403, "Forbidden: insufficient permissions");
  }

  next();
};

// middlewares/auth.middleware.js
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401);
      throw new Error('Invalid or expired token');
    }
  } else {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});
