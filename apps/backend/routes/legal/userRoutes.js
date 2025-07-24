import express from "express";
import { findUsersByEmailAndRole, getUserById, login, register, updateUserRole } from "../../controllers/legal/userController.js";
import { requireAuth, requireRoles } from "../../middlewares/auth/auth.middleware.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.get("/:id", requireAuth, getUserById);
router.put("/:id/role", requireAuth, requireRoles(["client", "firm", "admin", "owner"]), updateUserRole);

router.get("/", requireAuth, findUsersByEmailAndRole);

export default router;