import type { Request, Response, NextFunction } from "express";
import { createHttpError } from "../utils/errors.js";

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  // Always call next — this middleware just tries to enrich the request
  // without blocking unauthenticated requests.
  next();
}
