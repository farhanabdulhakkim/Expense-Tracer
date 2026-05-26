import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db";

import expenseRoutes from "./routes/expenseRoutes";
import authRoutes from "./routes/authRoutes";
import budgetRoutes from "./routes/budgetRoutes";

dotenv.config();

const app = express();

const PORT = 5000;

/*
  Middleware
*/
app.use(express.json());
app.use(cors());
/*
  Database
*/
connectDB();

/*
  Routes
*/
app.use("/auth", authRoutes);

app.use("/expenses", expenseRoutes);

app.use("/budget", budgetRoutes);

app.get("/", (_req, res) => {
  res.send("Backend Working Successfully");
});

/*
  Server
*/
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});