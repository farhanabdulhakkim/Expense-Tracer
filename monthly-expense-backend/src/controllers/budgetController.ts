import { Response } from "express";

import Budget from "../models/Budget";

import Expense from "../models/Expense";

import { AuthRequest } from "../middleware/authMiddleware";

/*
  Set Monthly Budget
*/
export const setBudget = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { amount, month, year } = req.body;

    /*
      Check existing budget
    */
    const existingBudget = await Budget.findOne({
      user: req.userId,
      month,
      year,
    });

    if (existingBudget) {
      existingBudget.amount = amount;

      await existingBudget.save();

      return res.status(200).json({
        message: "Budget updated successfully",

        data: existingBudget,
      });
    }

    /*
      Create new budget
    */
    const budget = await Budget.create({
      amount,
      month,
      year,

      user: req.userId,
    });

    res.status(201).json({
      message: "Budget created successfully",

      data: budget,
    });
  } catch (error: any) {
  console.log(error);

  res.status(500).json({
    message: error.message,
  });
}
};
export const getBudgetStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const currentDate = new Date();

    const month = currentDate.getMonth() + 1;

    const year = currentDate.getFullYear();

    /*
      Find budget
    */
    const budget = await Budget.findOne({
      user: req.userId,
      month,
      year,
    });

    if (!budget) {
      return res.status(404).json({
        message: "No budget set for this month",
      });
    }

    /*
      Get monthly expenses
    */
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59, 999);

    const expenses = await Expense.find({
      user: req.userId,
      createdAt: {
        $gte: startOfMonth,
        $lte: endOfMonth
      }
    });

    let totalSpent = 0;

    expenses.forEach((expense) => {
      totalSpent += expense.amount;
    });

    const remaining = budget.amount - totalSpent;

    res.status(200).json({
      message: "Budget status fetched successfully",

      budget: budget.amount,

      spent: totalSpent,

      remaining,

      status:
        remaining < 0
          ? "Exceeded"
          : "Within Budget",
    });
  } catch {
    res.status(500).json({
      message: "Error fetching budget status",
    });
  }
};