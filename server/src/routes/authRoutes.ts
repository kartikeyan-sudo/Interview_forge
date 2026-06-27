import { Router } from "express";
import {
  register,
  login,
  refresh,
  me,
  logout,
  updateProfile,
  forgotPassword,
  verifyEmail,
} from "../controllers/authController.js";
import { requireAuth } from "../middlewares/auth.js";
import { validateBody } from "../utils/errors.js";
import { updateProfileSchema } from "../schemas/index.js";

const router = Router();

// ── Public ──
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/forgot-password", forgotPassword);
router.post("/verify-email", verifyEmail);

// ── Protected ──
router.get("/me", requireAuth, me);
router.put("/me", requireAuth, validateBody(updateProfileSchema), updateProfile);
router.post("/logout", requireAuth, logout);

export const authRouter = router;
