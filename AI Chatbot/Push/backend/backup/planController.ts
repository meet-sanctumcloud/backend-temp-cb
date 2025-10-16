import { Request, Response } from "express";
import User from "../models/userModel";

// Mock plan data
const plans = [
  { name: "Free", price: 0, features: ["Basic AI access"] },
  { name: "Basic", price: 10, features: ["More AI agents", "Email support"] },
  {
    name: "Pro",
    price: 25,
    features: ["Unlimited agents", "Priority support"],
  },
];

// GET /plans — list available plans
export const getPlans = (req: Request, res: Response) => {
  res.json({ success: true, plans });
};

// POST /upgrade — upgrade the logged-in user's plan
export const upgradePlan = async (req: Request, res: Response) => {
  try {
    const { plan } = req.body;

    if (!plan)
      return res
        .status(400)
        .json({ success: false, message: "Missing plan name" });

    const validPlans = ["Free", "Basic", "Pro"];
    if (!validPlans.includes(plan))
      return res
        .status(400)
        .json({ success: false, message: "Invalid plan name" });

    // Ensure req.user exists
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: No user found" });
    }

    // Set plan expiry (planExpiresAt)
    let planDurationDays = 0;
    if (plan === "Basic") planDurationDays = 30;
    if (plan === "Pro") planDurationDays = 90;

    const expiresAt = planDurationDays
      ? new Date(Date.now() + planDurationDays * 24 * 60 * 60 * 1000)
      : null;

    const userId = req.user._id; // safe now

    const user = await User.findByIdAndUpdate(
      userId,
      { currentPlan: plan, planExpiresAt: expiresAt },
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
};

// GET /user/plan — get current plan of logged-in user
export const getUserPlan = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: No user found" });
    }

    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    res.json({
      success: true,
      currentPlan: user.currentPlan,
      planExpiresAt: user.planExpiresAt,
    });
  } catch (error: any) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};
