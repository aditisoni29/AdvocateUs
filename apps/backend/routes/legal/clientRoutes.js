import express from "express";
import {
  createClient,
  deleteClient,
  getClientById,
  getClients,
  updateClient
} from "../../controllers/legal/clientController.js";

import { verifyJwt, requireRoles } from "../../middlewares/auth/auth.middleware.js";

const router = express.Router();

// ✅ Apply JWT verification to all client routes
router.use(verifyJwt);

router.post("/", requireRoles("lawyer", "admin"), createClient);
router.get("/", requireRoles("lawyer", "admin"), getClients);
router.get("/:id", requireRoles("lawyer", "admin"), getClientById);
router.put("/:id", requireRoles("lawyer", "admin"), updateClient);
router.delete("/:id", requireRoles("lawyer", "admin"), deleteClient);

export default router;
