import express from "express";
import { registerUser, loginUser, verifyToken } from "../services/authService.js";

const router = express.Router();

// Register a new user
router.post("/register", async (req, res) => {
  try {
    const token = await registerUser(req.body);
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login an existing user
router.post("/login", async (req, res) => {
  try {
    const token = await loginUser(req.body.email, req.body.password);
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Verify token (for protected routes)
router.get("/verify", (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Extract token from header
    const userData = verifyToken(token);
    res.json(userData);
  } catch (err) {
    res.status(401).json({ error: "Unauthorized" });
  }
});

export default router;