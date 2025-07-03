import express from "express";
import {
  createClient,
  getClients,
  getClientById,
  updateClient,
  deleteClient
} from "../controllers/clientController.js";

const router = express.Router();

// /api/v1/clients
router.post("/", createClient);
router.get("/", getClients);
router.get("/:id", getClientById);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient);

export default router;
