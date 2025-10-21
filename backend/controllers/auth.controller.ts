import { Request, Response } from "express";
import * as AuthService from "../services/auth.service";
import { AuthenticatedRequest } from "../middlewares/auth";

export async function register(req: Request, res: Response) {
  try {
    const { email, password, username } = req.body ?? {};
    if (!email || !password) return res.status(400).json({ message: "email and password are required" });
    const result = await AuthService.register({ email, password, username });
    return res.status(201).json(result);
  } catch (err: any) {
    const msg = err?.message ?? "Failed to register";
    const code = msg.includes("already") ? 409 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) return res.status(400).json({ message: "email and password are required" });
    const result = await AuthService.login({ email, password });
    return res.status(200).json(result);
  } catch (err: any) {
    const msg = err?.message ?? "Failed to login";
    const code = msg.includes("Invalid") ? 401 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function me(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await AuthService.getMe(req.userId);
    return res.status(200).json({ user });
  } catch (err: any) {
    const msg = err?.message ?? "Failed to get profile";
    return res.status(400).json({ message: msg });
  }
}
