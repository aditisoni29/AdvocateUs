import express from "express";
import { register, login, updateUserRole } from "../controllers/userController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.put("/:id/role", authenticate, authorizeRoles(["owner", "admin"]), updateUserRole);

export default router;