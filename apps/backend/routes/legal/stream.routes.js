import express from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { getStreamToken } from "../controllers/streamController.js";

const router = express.Router();

// GET /api/v1/stream/token
router.get("/token", verifyJwt, getStreamToken);

export default router;
