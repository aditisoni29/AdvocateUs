import express from "express";
import paymentController from "../controllers/paymentController.js";
const router = express.Router();

const { createOrder, verifyPayment, handleWebhook } = paymentController;

router.post("/create-order", createOrder);
router.post("/verify", verifyPayment);
router.post("/webhook", handleWebhook);

export default router;
