import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Middleware para loguear todas las requests
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const userId = (req as any).user?.id;

  // Log request
  logger.info(`${req.method} ${req.path}`, {
    query: req.query,
    params: req.params
  }, userId, req.ip);

  // Log response cuando termine
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 400 ? 'error' : 'info';
    
    if (logLevel === 'error') {
      logger.error(`${req.method} ${req.path} - ${res.statusCode}`, {
        duration: `${duration}ms`,
        statusCode: res.statusCode
      }, userId, req.ip);
    } else {
      logger.info(`${req.method} ${req.path} - ${res.statusCode}`, {
        duration: `${duration}ms`,
        statusCode: res.statusCode
      }, userId, req.ip);
    }
  });

  next();
};
