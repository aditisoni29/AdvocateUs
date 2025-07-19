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

router.post("/", requireRoles("lawyer", "admin","firm"), createClient);
router.get("/", requireRoles("lawyer", "admin","firm"), getClients);
router.get("/:id", requireRoles("lawyer", "admin","firm"), getClientById);
router.put("/:id", requireRoles("lawyer", "admin","firm"), updateClient);
router.delete("/:id", requireRoles("lawyer", "admin","firm"), deleteClient);

export default router;
