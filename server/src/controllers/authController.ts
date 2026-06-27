import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import {
  hashPassword,
  signAccessToken,
  signRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
  refreshTokenCookieOpts,
} from "../utils/auth.js";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schemas/index.js";
import { asyncHandler, createHttpError } from "../utils/errors.js";
import { success } from "../utils/response.js";
import type { AuthenticatedRequest } from "../middlewares/auth.js";

// ───────────────────────── REGISTER ─────────────────────────

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw createHttpError(409, "Email already registered");

  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      phone: data.phone,
    },
    select: { id: true, name: true, email: true },
  });

  const accessToken = signAccessToken(user.id, "USER");
  const refreshToken = signRefreshToken(user.id);
  const refreshHash = await hashRefreshToken(refreshToken);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshHash },
  });

  res
    .status(201)
    .cookie("refresh_token", refreshToken, refreshTokenCookieOpts)
    .json(success({ user, accessToken }, "Account created successfully"));
});

// ───────────────────────── LOGIN ─────────────────────────

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.passwordHash)
    throw createHttpError(401, "Invalid email or password");

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) throw createHttpError(401, "Invalid email or password");

  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id);
  const refreshHash = await hashRefreshToken(refreshToken);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshHash },
  });

  res
    .status(200)
    .cookie("refresh_token", refreshToken, refreshTokenCookieOpts)
    .json(
      success(
        {
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
          accessToken,
        },
        "Logged in",
      ),
    );
});

// ───────────────────────── REFRESH ─────────────────────────

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = (req as Request & { cookies?: Record<string, string> }).cookies?.refresh_token;
  if (!token) throw createHttpError(401, "No refresh token");

  const payload = z.object({ sub: z.string() }).parse(
    verifyRefreshToken(token)
  );

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.refreshHash) throw createHttpError(401, "Invalid refresh token");

  const valid = await bcrypt.compare(token, user.refreshHash);
  if (!valid) throw createHttpError(401, "Invalid refresh token");

  const accessToken = signAccessToken(user.id, user.role);
  const newRefresh = signRefreshToken(user.id);
  const newHash = await hashRefreshToken(newRefresh);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshHash: newHash },
  });

  res
    .status(200)
    .cookie("refresh_token", newRefresh, refreshTokenCookieOpts)
    .json(success({ accessToken }, "Token refreshed"));
});

// ───────────────────────── ME ─────────────────────────

export const me = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, phone: true, role: true,
      college: true, degree: true, currentYear: true,
      experienceLevel: true, targetJobRole: true,
      skills: true, technologies: true, careerGoal: true,
      isEmailVerified: true,
    },
  });
  if (!user) throw createHttpError(404, "User not found");
  res.json(success(user));
});

// ───────────────────────── LOGOUT ─────────────────────────

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  await prisma.user.update({ where: { id: userId }, data: { refreshHash: null } });
  res.clearCookie("refresh_token", { path: "/api/auth/refresh" });
  res.json(success(null, "Logged out"));
});

// ───────────────────────── UPDATE PROFILE ─────────────────────────

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req as AuthenticatedRequest;
  const data = req.body; // already validated by validateBody middleware

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      skills: data.skills ? JSON.stringify(data.skills) : undefined,
      technologies: data.technologies ? JSON.stringify(data.technologies) : undefined,
    },
    select: {
      id: true, name: true, email: true, phone: true,
      college: true, degree: true, currentYear: true,
      experienceLevel: true, targetJobRole: true,
      skills: true, technologies: true, careerGoal: true,
    },
  });
  res.json(success(updated, "Profile updated"));
});

// ───────────────────────── FORGOT PASSWORD (stub — logs token) ─────────────────────────

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  forgotPasswordSchema.parse(req.body);
  logger.info({ email: req.body.email }, "forgot-password requested (token would be emailed)");
  res.json(success(null, "If the email exists, a reset link has been logged to the console."));
});

// ───────────────────────── VERIFY EMAIL (stub — logs token) ─────────────────────────

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  verifyEmailSchema.parse(req.body);
  logger.info({ token: req.body.token }, "email verification requested");
  res.json(success(null, "Email verification logged. Wire up an email provider for production."));
});
