import { Router } from 'express';
import {
  consolidateByCenterCost,
  consolidateByProject,
  consolidateByEmployee,
  consolidateByPeriod,
  generatePayrollFile,
  generateAccountingReport,
  generateMonthlyReport
} from '../controllers/consolidation.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

export const consolidationRoutes = Router();

consolidationRoutes.use(authenticate);
consolidationRoutes.use(authorize('CONTABILIDAD', 'ADMINISTRADOR'));

consolidationRoutes.get('/center-cost', consolidateByCenterCost);
consolidationRoutes.get('/project', consolidateByProject);
consolidationRoutes.get('/employee', consolidateByEmployee);
consolidationRoutes.get('/period', consolidateByPeriod);
consolidationRoutes.get('/payroll-file', generatePayrollFile);
consolidationRoutes.get('/accounting-report', generateAccountingReport);
consolidationRoutes.get('/monthly-report', generateMonthlyReport);
