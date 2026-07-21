import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError, type ValidationDetail } from '../lib/errors.js';

type ValidationTarget = 'body' | 'query' | 'params';

interface ValidateSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

function formatZodErrors(error: { issues: Array<{ path: (string | number)[]; message: string }> }): ValidationDetail[] {
  return error.issues.map((issue) => ({
    path: issue.path.join('.') || 'root',
    message: issue.message,
  }));
}

function validateTarget(req: Request, target: ValidationTarget, schema: ZodSchema): void {
  const result = schema.safeParse(req[target]);
  if (!result.success) {
    throw new ValidationError('Request validation failed', formatZodErrors(result.error));
  }
  (req as Record<ValidationTarget, unknown>)[target] = result.data;
}

export function validate(schemas: ValidateSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        validateTarget(req, 'body', schemas.body);
      }
      if (schemas.query) {
        validateTarget(req, 'query', schemas.query);
      }
      if (schemas.params) {
        validateTarget(req, 'params', schemas.params);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
