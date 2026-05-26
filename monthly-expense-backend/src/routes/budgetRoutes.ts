import { Router } from "express";

import {
  setBudget,
  getBudgetStatus,
} from "../controllers/budgetController";

import { protect } from "../middleware/authMiddleware";

const router = Router();

router.post("/", protect, setBudget);

router.get("/status", protect, getBudgetStatus);

export default router;