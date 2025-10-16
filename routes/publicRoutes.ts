import { Router } from "express";
import { getUserAIAgent, login, signup } from "../controllers/authController";
import {
  getPlans,
  upgradePlan,
  getUserPlan,
} from "../controllers/planController";

const router = Router();

router.post("/login", login);
router.post("/signup", signup);
router.get("/ai-agents/:aiAgentSlug", getUserAIAgent);

// new plan routes
// router.get("/plans", getPlans);

export default router;
