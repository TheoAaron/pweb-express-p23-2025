import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const header = req.headers["authorization"] || req.headers["Authorization"]; // Node types
    if (!header || Array.isArray(header)) {
      return res.status(401).json({ message: "Missing Authorization header" });
    }
    const [type, token] = header.split(" ");
    if (type !== "Bearer" || !token) {
      return res.status(401).json({ message: "Invalid Authorization header" });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT secret not configured" });
    }
    const payload = jwt.verify(token, secret) as { sub?: string };
    if (!payload?.sub) return res.status(401).json({ message: "Invalid token payload" });
    req.userId = payload.sub;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
