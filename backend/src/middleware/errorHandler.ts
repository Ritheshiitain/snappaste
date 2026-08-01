import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

/** Extended Error type with HTTP status and short code */
export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

/** Factory to create structured AppErrors */
export const createError = (
  message: string,
  statusCode: number,
  code: string
): AppError => {
  const err = new Error(message) as AppError;
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

/**
 * Centralized error handler middleware.
 * Must be registered LAST with `app.use(errorHandler)`.
 * Always returns a consistent JSON shape: { error: { message, code } }
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const statusCode = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_ERROR';

  // Mask internal error details in production
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : (err.message ?? 'Unknown error');

  console.error(`[${new Date().toISOString()}] ${code} (${statusCode}): ${err.message}`);
  if (statusCode === 500) console.error(err.stack);

  res.status(statusCode).json({ error: { message, code } });
};
