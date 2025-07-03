import express from "express";
import { createLawFirm, updateLawFirm, inviteUserToFirm } from "../controllers/lawFirmController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/", authenticate, authorizeRoles(["owner"]), createLawFirm);
router.put("/:id", authenticate, authorizeRoles(["owner", "admin"]), updateLawFirm);
router.post("/:id/invite", authenticate, authorizeRoles(["owner", "admin"]), inviteUserToFirm);

export default router;