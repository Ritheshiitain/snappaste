import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Middleware factory: validates req.body against a Zod schema.
 * On success, replaces req.body with the parsed (coerced) value.
 * On failure, responds 400 with a structured error.
 */
export const validateBody =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = formatZodError(result.error);
      res.status(400).json({ error: { message, code: 'VALIDATION_ERROR' } });
      return;
    }
    req.body = result.data;
    next();
  };

/**
 * Middleware factory: validates req.query against a Zod schema.
 */
export const validateQuery =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const message = formatZodError(result.error);
      res.status(400).json({ error: { message, code: 'VALIDATION_ERROR' } });
      return;
    }
    // Cast is safe here because the validated type matches the schema
    req.query = result.data as typeof req.query;
    next();
  };

const formatZodError = (error: ZodError): string =>
  error.errors
    .map((e) => (e.path.length ? `${e.path.join('.')}: ${e.message}` : e.message))
    .join('; ');
