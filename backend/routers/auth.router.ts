import { Router } from "express";
import * as AuthController from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";

const router = Router();

// Register
router.post("/register", AuthController.register);

// Login
router.post("/login", AuthController.login);

// Get Me
router.get("/me", requireAuth, AuthController.me);

export default router;
