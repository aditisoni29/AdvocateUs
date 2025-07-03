// routes/availabilityRoutes.js
import express from "express";
import { getAvailability, setAvailability } from "../controllers/availabilityController.js";

const router = express.Router();

// Clients & lawyers can fetch availability
router.get(
  "/:lawyerId",
    // or remove permitRoles if you want it public
  getAvailability
);

router.post("/lawyer", setAvailability);


export default router;
