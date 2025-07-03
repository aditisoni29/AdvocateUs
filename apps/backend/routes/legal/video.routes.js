import { Router } from 'express';
import { getVideoByTitle } from "../controllers/video.controller.js";
import { verifyJwt } from "../middlewares/auth.Middleware.js";
// import { verifyJwt } from "../middlewares/auth.middleware.js";

const router = Router();

// Protected route - Authentication required
router.route("/getVideoByTitle").get(verifyJwt, getVideoByTitle);

// Add other routes that require authentication below
// Example: router.use(verifyJwt); // Apply to routes below this line
// router.route("/").post(verifyJwt, uploadVideo); // Example for protected routes

export default router;