import { Request, Response } from "express";
import Expense from "../models/Expense";
import { AuthRequest } from "../middleware/authMiddleware";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import PDFDocument from "pdfkit";

// Date boundary resolver helper
const getDateRange = (timeframe?: string) => {
  const start = new Date();
  const end = new Date();

  // Set end of today
  end.setHours(23, 59, 59, 999);

  if (timeframe === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (timeframe === "week") {
    // Sunday start of week
    const day = start.getDay();
    const diff = start.getDate() - day;
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    // Saturday end of week
    end.setDate(start.getDate() + 6);
  } else if (timeframe === "year") {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  } else if (timeframe === "all") {
    start.setFullYear(2000, 0, 1);
    start.setHours(0, 0, 0, 0);
    end.setFullYear(2100, 11, 31);
  } else {
    // Default is current Month
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(end.getMonth() + 1, 0);
  }

  return { start, end };
};

export const createExpense = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const expense = await Expense.create({
      ...req.body,
      user: req.userId,
    });

    res.status(201).json({
      message: "Expense Saved",
      data: expense,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
};

export const getExpenses = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { category, spentFor, timeframe } = req.query;

    const filter: any = {
      user: req.userId,
    };

    if (category) {
      filter.category = category;
    }

    if (spentFor) {
      filter.spentFor = spentFor;
    }

    if (timeframe) {
      const { start, end } = getDateRange(timeframe as string);
      filter.createdAt = {
        $gte: start,
        $lte: end,
      };
    }

    const expenses = await Expense.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      message: "Expenses fetched successfully",
      count: expenses.length,
      data: expenses,
    });
  } catch {
    res.status(500).json({
      message: "Error fetching expenses",
    });
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response) => {
  try {
    const deleted = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!deleted) return res.status(404).json({ message: "Expense not found" });
    res.status(200).json({ message: "Expense deleted successfully", data: deleted });
  } catch {
    res.status(500).json({ message: "Error deleting expense" });
  }
};

export const updateExpense = async (req: AuthRequest, res: Response) => {
  try {
    const updated = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      req.body,
      {
        new: true,
      }
    );
    if (!updated) return res.status(404).json({ message: "Expense not found" });
    res.status(200).json({ message: "Expense updated successfully", data: updated });
  } catch {
    res.status(500).json({ message: "Error updating expense" });
  }
};

export const getExpenseSummary = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { timeframe } = req.query;
    const { start, end } = getDateRange(timeframe as string);

    const expenses = await Expense.find({
      user: req.userId,
      createdAt: {
        $gte: start,
        $lte: end,
      },
    });

    let totalSpent = 0;
    let selfSpent = 0;
    let othersSpent = 0;

    expenses.forEach((expense) => {
      totalSpent += expense.amount;

      if (expense.spentFor === "Self") {
        selfSpent += expense.amount;
      } else {
        othersSpent += expense.amount;
      }
    });

    res.status(200).json({
      message: "Expense summary fetched successfully",
      summary: {
        totalSpent,
        selfSpent,
        othersSpent,
      },
    });
  } catch {
    res.status(500).json({
      message: "Error fetching summary",
    });
  }
};

export const getCategorySummary = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { timeframe } = req.query;
    const { start, end } = getDateRange(timeframe as string);

    const summary = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.userId),
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$category",
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
    ]);

    res.status(200).json({
      message: "Category summary fetched successfully",
      data: summary,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching category summary",
    });
  }
};

export const getMonthlyTrends = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const trends = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.userId),
        },
      },
      {
        $group: {
          _id: {
            month: {
              $month: "$createdAt",
            },
          },
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          "_id.month": 1,
        },
      },
    ]);

    res.status(200).json({
      message: "Monthly trends fetched successfully",
      data: trends,
    });
  } catch {
    res.status(500).json({
      message: "Error fetching monthly trends",
    });
  }
};

export const getTopCategory = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { timeframe } = req.query;
    const { start, end } = getDateRange(timeframe as string);

    const topCategory = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.userId),
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$category",
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          totalAmount: -1,
        },
      },
      {
        $limit: 1,
      },
    ]);

    res.status(200).json({
      message: "Top spending category fetched successfully",
      topCategory: topCategory[0],
    });
  } catch {
    res.status(500).json({
      message: "Error fetching top category",
    });
  }
};

export const getRecentExpenses = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { timeframe } = req.query;
    const { start, end } = getDateRange(timeframe as string);

    const expenses = await Expense.find({
      user: req.userId,
      createdAt: {
        $gte: start,
        $lte: end,
      },
    })
      .sort({
        createdAt: -1,
      })
      .limit(5);

    res.status(200).json({
      message: "Recent expenses fetched successfully",
      data: expenses,
    });
  } catch {
    res.status(500).json({
      message: "Error fetching recent expenses",
    });
  }
};

export const exportExpenses = async (req: Request, res: Response) => {
  try {
    const token = req.query.token as string;
    const format = req.query.format as string;
    const range = req.query.range as string;

    if (!token) {
      return res.status(401).json({ message: "Authentication token is required" });
    }

    /*
      Verify token manually for browser download requests
    */
    let decoded: any;
    try {
      decoded = jwt.verify(token, "secretkey");
    } catch {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const userId = decoded.userId;

    /*
      Resolve timeframe boundaries
    */
    const { start, end } = getDateRange(range);

    const expenses = await Expense.find({
      user: userId,
      createdAt: {
        $gte: start,
        $lte: end,
      },
    }).sort({ createdAt: -1 });

    if (format === "csv") {
      let csvContent = "\uFEFFTitle,Amount,Category,Spent For,Date\n"; // Include UTF-8 BOM for proper Excel display
      expenses.forEach((expense) => {
        const title = `"${expense.title.replace(/"/g, '""')}"`;
        const amount = expense.amount;
        const category = `"${expense.category}"`;
        const spentFor = `"${expense.spentFor}"`;
        const date = new Date(expense.createdAt).toLocaleDateString("en-US");
        csvContent += `${title},${amount},${category},${spentFor},${date}\n`;
      });

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="expenses_${range}_export.csv"`
      );
      return res.status(200).send(csvContent);
    }

    if (format === "pdf") {
      const doc = new PDFDocument({ margin: 50 });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="expenses_${range}_export.pdf"`
      );

      doc.pipe(res);

      // Render Title
      doc.font("Helvetica-Bold").fontSize(22).text("Expense Tracker Report", { align: "center" });
      doc.moveDown(0.5);

      const rangeText =
        range === "month"
          ? "Current Month"
          : range === "year"
          ? "Current Year"
          : "All Time";

      doc.font("Helvetica").fontSize(11).text(`Timeframe: ${rangeText}`, { align: "center" });
      doc.text(`Generated on: ${new Date().toLocaleDateString("en-US")}`, { align: "center" });
      doc.moveDown(1.5);

      // Calculate totals
      let totalSpent = 0;
      let spentSelf = 0;
      let spentOthers = 0;
      const categories: { [key: string]: number } = {};

      expenses.forEach((exp) => {
        totalSpent += exp.amount;
        if (exp.spentFor === "Self") {
          spentSelf += exp.amount;
        } else {
          spentOthers += exp.amount;
        }
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
      });

      // Draw Summary Card
      doc.font("Helvetica-Bold").fontSize(14).text("Financial Summary");
      doc.moveDown(0.5);
      doc.font("Helvetica").fontSize(11);
      doc.text(`Total Spent: INR ${totalSpent.toFixed(2)}`);
      doc.text(`Spent for Self: INR ${spentSelf.toFixed(2)}`);
      doc.text(`Spent for Others: INR ${spentOthers.toFixed(2)}`);
      doc.moveDown(1.2);

      // Category Breakdown
      doc.font("Helvetica-Bold").fontSize(12).text("Category Breakdown:");
      doc.moveDown(0.4);
      doc.font("Helvetica").fontSize(11);
      Object.keys(categories).forEach((cat) => {
        doc.text(`- ${cat}: INR ${categories[cat].toFixed(2)}`);
      });
      doc.moveDown(1.8);

      // Table Header
      doc.font("Helvetica-Bold").fontSize(14).text("Detailed Transactions");
      doc.moveDown(0.5);

      // Simple Table
      const yHeader = doc.y;
      doc.font("Helvetica-Bold").fontSize(10);
      doc.text("Date", 50, yHeader);
      doc.text("Title", 130, yHeader);
      doc.text("Category", 280, yHeader);
      doc.text("Spent For", 380, yHeader);
      doc.text("Amount (INR)", 480, yHeader, { align: "right" });

      doc.moveTo(50, yHeader + 15).lineTo(550, yHeader + 15).stroke();
      doc.moveDown(1.5);
      doc.font("Helvetica");

      expenses.forEach((exp) => {
        if (doc.y > 700) {
          doc.addPage();
        }
        const yRow = doc.y;
        const dateStr = new Date(exp.createdAt).toLocaleDateString("en-US");
        doc.text(dateStr, 50, yRow);
        doc.text(exp.title, 130, yRow, { width: 140, lineBreak: false });
        doc.text(exp.category, 280, yRow);
        doc.text(exp.spentFor, 380, yRow);
        doc.text(exp.amount.toFixed(2), 480, yRow, { align: "right" });
        doc.moveDown(1);
      });

      doc.end();
      return;
    }

    return res.status(400).json({ message: "Invalid format requested" });
  } catch (error: any) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};