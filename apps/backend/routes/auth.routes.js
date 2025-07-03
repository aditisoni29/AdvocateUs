// src/routes/auth.js

import express from "express";
import {
    getProfile,
    listAllUsers,
    login,
    logout,
    register
} from "../controllers/authController.js";
import { requireRole } from "../middlewares/auth.Middleware.js";

// Multer-S3 uploader configured in uploadS3.js
import { avatarUpload } from "../middlewares/uploadS3.js";

const router = express.Router();

// Public routes
router.post(
  "/register",
  avatarUpload.single("avatar"), // handle single file field "avatar"
  register
);
router.post("/login", login);

// Protected routes (JWT required)
router.post("/logout", logout);
router.get("/profile", getProfile);

// Admin-only
router.get("/all", requireRole("admin"), listAllUsers);

export default router;
