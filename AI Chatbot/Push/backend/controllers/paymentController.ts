import { Request, Response } from "express";
import crypto from "crypto";
import { razorpay } from "../config/razorpay";
import User from "../models/userModel";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { planName } = req.body; // e.g. "Pro"

    // set price based on plan
    const plans: Record<string, number> = {
      Free: 0,
      Basic: 49900, // ₹499.00
      Pro: 99900, // ₹999.00
    };

    const amount = plans[planName];
    if (!amount) return res.status(400).json({ message: "Invalid plan" });

    const order = await razorpay.orders.create({
      amount, // in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    res.json({
      success: true,
      order,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create Razorpay order" });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      planName,
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(sign)
      .digest("hex");

    if (expectedSign === razorpay_signature) {
      // ✅ Payment verified — update user plan
      await User.findByIdAndUpdate(
        userId,
        {
          currentPlan: planName,
          planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // optional: 30 days expiry
        },
        { new: true } // return updated document
      );

      res.json({
        success: true,
        message: "Payment verified and plan upgraded",
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Payment verification failed" });
  }
};
