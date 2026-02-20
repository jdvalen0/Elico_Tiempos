import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

export const auditRoutes = Router();

auditRoutes.use(authenticate);
auditRoutes.use(authorize('ADMINISTRADOR'));

auditRoutes.get('/', getAuditLogs);
