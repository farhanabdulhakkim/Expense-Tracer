import { Router } from "express";

import {
  createExpense,
  getExpenses,
  deleteExpense,
  updateExpense,
  getExpenseSummary,
  getCategorySummary,
  getMonthlyTrends,
  getTopCategory,
  getRecentExpenses,
  exportExpenses
} from "../controllers/expenseController";

import { protect } from "../middleware/authMiddleware";

const router = Router();

router.get("/export", exportExpenses);

/*
 Analytics Routes
*/

router.get("/summary", protect, getExpenseSummary);

router.get("/category-summary", protect, getCategorySummary);

router.get("/monthly-trends", protect, getMonthlyTrends);

router.get("/top-category", protect, getTopCategory);
router.get("/recent", protect, getRecentExpenses);
/*
 CRUD Routes
*/
router.post("/", protect, createExpense);

router.get("/", protect, getExpenses);

router.delete("/:id", protect, deleteExpense);

router.put("/:id", protect, updateExpense);

export default router;