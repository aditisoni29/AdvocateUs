import express from "express";
import {
  createClient,
  deleteClient,
  getClientById,
  getClients,
  updateClient
} from "../../controllers/legal/clientController.js";
import { requireRoles } from "../../middlewares/auth/auth.middleware.js";

const router = express.Router();

// /api/v1/clients
router.post("/",requireRoles("lawyer","admin"), createClient);
router.get("/", requireRoles("lawyer","admin"), getClients);
router.get("/:id", requireRoles("lawyer","admin"), getClientById);
router.put("/:id", requireRoles("lawyer","admin"), updateClient);
router.delete("/:id", requireRoles("lawyer","admin"), deleteClient);

export default router;
