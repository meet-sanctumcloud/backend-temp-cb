import express, { Request, Response } from "express";
import User from "../models/userModel";

const router = express.Router();

// Mock plans data
const plans = [
  { name: "Free", price: 0, features: ["Limited AI agents", "Basic support"] },
  { name: "Basic", price: 10, features: ["5 AI agents", "Email support"] },
  {
    name: "Pro",
    price: 25,
    features: ["Unlimited AI agents", "Priority support"],
  },
];

// GET /api/plans → show all plans
router.get("/plans", (req: Request, res: Response) => {
  res.json({ success: true, plans });
});

// POST /api/upgrade → upgrade user's plan
router.post("/upgrade", async (req: Request, res: Response) => {
  try {
    const { userId, plan } = req.body;

    if (!userId || !plan)
      return res
        .status(400)
        .json({ success: false, message: "Missing userId or plan" });

    // Validate plan
    const validPlans = ["Free", "Basic", "Pro"];
    if (!validPlans.includes(plan))
      return res
        .status(400)
        .json({ success: false, message: "Invalid plan name" });

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      { currentPlan: plan },
      { new: true }
    );

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    res.json({ success: true, message: `Plan updated to ${plan}`, user });
  } catch (error: any) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// GET /api/user/:id/plan → get user's current plan
router.get("/user/:id/plan", async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    res.json({ success: true, currentPlan: user.currentPlan });
  } catch (error: any) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

export default router;
