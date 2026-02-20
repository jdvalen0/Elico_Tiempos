import { Router } from 'express';
import {
  getPendingApprovals,
  approveReport,
  rejectReport,
  returnForCorrection
} from '../controllers/approvals.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

export const approvalsRoutes = Router();

approvalsRoutes.use(authenticate);

approvalsRoutes.get('/pending', authorize('DIRECTOR', 'ADMINISTRADOR'), getPendingApprovals);
approvalsRoutes.post('/:id/approve', authorize('DIRECTOR', 'ADMINISTRADOR'), approveReport);
approvalsRoutes.post('/:id/reject', authorize('DIRECTOR', 'ADMINISTRADOR'), rejectReport);
approvalsRoutes.post('/:id/return', authorize('DIRECTOR', 'ADMINISTRADOR'), returnForCorrection);
