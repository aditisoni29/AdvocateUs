import express from "express";
import { sendMessage, getMessages } from "../controllers/messageController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/send", authenticate, sendMessage);
router.get("/:sender/:receiver", authenticate, getMessages);

export default router;