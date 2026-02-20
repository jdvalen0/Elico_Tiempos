import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { createError } from './errorHandler';

/**
 * Middleware para validar el body de la request con un schema de Zod
 */
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err: any) => ({
          path: err.path.join('.'),
          message: err.message
        }));
        return next(createError(`Validation error: ${errors.map((e: any) => e.message).join(', ')}`, 400));
      }
      next(error);
    }
  };
};

/**
 * Middleware para validar query parameters
 */
export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err: any) => ({
          path: err.path.join('.'),
          message: err.message
        }));
        return next(createError(`Query validation error: ${errors.map((e: any) => e.message).join(', ')}`, 400));
      }
      next(error);
    }
  };
};

/**
 * Middleware para validar params
 */
export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err: any) => ({
          path: err.path.join('.'),
          message: err.message
        }));
        return next(createError(`Params validation error: ${errors.map((e: any) => e.message).join(', ')}`, 400));
      }
      next(error);
    }
  };
};
