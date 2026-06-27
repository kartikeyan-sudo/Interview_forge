import { ZodError, type ZodTypeAny } from "zod";
import type { Request, Response, NextFunction } from "express";

/**
 * Wraps an async route handler so unhandled errors are forwarded to Express
 * error middleware instead of crashing the process.
 */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

/**
 * Validates `req.body` against a Zod schema. Attaches parsed data to
 * `req.body` (overwrite) so downstream handlers work with the validated shape.
 */
export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          createHttpError(
            400,
            "Validation error",
            err.errors.map((e) => ({
              field: e.path.join("."),
              message: e.message,
            })),
          ),
        );
        return;
      }
      next(err);
    }
  };
}

/**
 * Minimal HTTP error class compatible with Express error middleware.
 */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function createHttpError(
  statusCode: number,
  message: string,
  details?: unknown,
): HttpError {
  return new HttpError(statusCode, message, details);
}

/**
 * Central Express error handler. Always returns JSON.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation error",
      details: err.errors,
    });
    return;
  }

  const status = (err as { statusCode?: number }).statusCode ?? 500;
  res.status(status).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
}
