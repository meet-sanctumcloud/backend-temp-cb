// routes/protectedRoutes.js
import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware";
import {
  createAIAgentStepOne,
  updateAIAgentStepTwo,
  getUserAIAgent,
  uploadStepOne,
  uploadStepTwo,
  uploadStepThree,
  updateAIAgentStepThree,
} from "../controllers/aiAgentController";
import { checkAuth } from "../controllers/authController";
import {
  getPlans,
  upgradePlan,
  getUserPlan,
} from "../controllers/planController";

const router = Router();

// Apply authMiddleware to all routes
router.use(authMiddleware);

// Routes for AI agent creation and updates
router.post("/ai-agents/step1", uploadStepOne, createAIAgentStepOne);
router.put("/ai-agents/step2/:id", uploadStepTwo, updateAIAgentStepTwo); // Updated with uploadStepTwo
router.put("/ai-agents/step3/:id", uploadStepThree, updateAIAgentStepThree);
router.get("/ai-agents", getUserAIAgent);
router.get("/me", checkAuth);

// Plan routes — only accessible to logged-in users
router.get("/plans", getPlans);
router.post("/upgrade", upgradePlan);
router.get("/user/plan", getUserPlan);
router.get("/user/:id/plan", getUserPlan);

export default router;
