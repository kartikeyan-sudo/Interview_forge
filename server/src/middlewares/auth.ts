import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth.js";
import { createHttpError } from "../utils/errors.js";

/**
 * Must be placed after cookie-parser so `req.cookies` is populated.
 * Decodes the access token from the Authorization header or from the
 * access_token cookie (mobile-friendly fallback).
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  const cookie = (req as Request & { cookies?: Record<string, string> }).cookies?.access_token;
  const token = header || cookie;

  if (!token) {
    return next(createHttpError(401, "Authentication required"));
  }

  try {
    const payload = verifyAccessToken(token);
    (req as AuthenticatedRequest).userId = payload.sub as string;
    (req as AuthenticatedRequest).userRole = payload.role as string;
    next();
  } catch {
    next(createHttpError(401, "Invalid or expired token"));
  }
}

export interface AuthenticatedRequest extends Request {
  userId: string;
  userRole: string;
}
