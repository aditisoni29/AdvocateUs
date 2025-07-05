// src/routes/payment.js
import express from "express";
import paymentController from "../controllers/payment.controller.js";
import { requireRoles, verifyJwt } from "../middlewares/auth/auth.middleware.js";

const router = express.Router();

// 1️⃣ Webhook comes from the payment provider — no JWT or roles
router.post("/webhook", paymentController.handleWebhook);

// 2️⃣ Everything else needs a valid token…
router.use(verifyJwt);

// 3️⃣ Clients can create orders & verify their own payments
router.post(
  "/create-order",
  requireRoles("client"),
  paymentController.createOrder
);
router.post(
  "/verify-payment",
  requireRoles("client"),
  paymentController.verifyPayment
);

// 4️⃣ Lawyers, Employees & Admins can list all payments (legal view)
router.get(
  "/history",
  requireRoles("lawyer","employee","admin"),
  paymentController.listPayments
);

export default router;
