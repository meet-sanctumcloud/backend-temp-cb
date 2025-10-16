import express from "express";
import { createOrder, verifyPayment } from "../controllers/paymentController";
import authMiddleware from "../middlewares/authMiddleware";

const router = express.Router();

// Logged-in user can create an order
router.post("/create-order", authMiddleware, createOrder);

// Razorpay webhook or verify endpoint
router.post("/verify", verifyPayment);

export default router;
