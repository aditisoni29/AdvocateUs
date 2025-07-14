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

// Apply role-based middleware to all routes
router.use(requireRoles("lawyer", "admin"));

// RESTful client management endpoints
// GET /api/v1/clients - List all clients
router.get("/", getClients);

// GET /api/v1/clients/:id - Get a single client by ID
router.get("/:id", getClientById);

// POST /api/v1/clients - Create a new client
router.post("/", createClient);

// PUT /api/v1/clients/:id - Update a client
router.put("/:id", updateClient);

// DELETE /api/v1/clients/:id - Delete a client
router.delete("/:id", deleteClient);

export default router; 