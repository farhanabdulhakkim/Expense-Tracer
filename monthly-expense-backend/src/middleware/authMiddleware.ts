import { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
}

export const protect = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    /*
      Get token
    */
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    /*
      Extract token
    */
    const token = authHeader.split(" ")[1];

    /*
      Verify token
    */
    const decoded = jwt.verify(token, "secretkey") as {
      userId: string;
    };

    /*
      Attach userId
    */
    req.userId = decoded.userId;

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};