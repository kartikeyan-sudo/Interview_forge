import type { Request, Response, NextFunction } from "express";
import { createHttpError } from "../utils/errors.js";
import { env } from "../config/env.js";

import type { AuthenticatedRequest } from "./auth.js";

/**
 * Rate limiter — stricter for auth endpoints.
 */
export function authRateLimit(_req: Request, _res: Response, next: NextFunction): void {
  // Applied via express-rate-limit middleware in app.ts
  next();
}

/**
 * Restricts a route to ADMIN users. Must be placed after requireAuth.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  const role = (req as AuthenticatedRequest).userRole;
  if (role !== "ADMIN") {
    return next(createHttpError(403, "Admin access required"));
  }
  next();
}

/**
 * Rejects requests in production when NODE_ENV is not "production".
 * Useful for seed endpoints or debug routes.
 */
export function devOnly(_req: Request, _res: Response, next: NextFunction): void {
  if (!env.isDev) {
    return next(createHttpError(404, "Not available in production"));
  }
  next();
}
