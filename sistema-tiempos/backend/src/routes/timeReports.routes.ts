import { Router } from 'express';
import {
  createTimeReport,
  getTimeReports,
  getTimeReportById,
  updateTimeReport,
  deleteTimeReport,
  sendForApproval
} from '../controllers/timeReports.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

export const timeReportsRoutes = Router();

// Todas las rutas requieren autenticación
timeReportsRoutes.use(authenticate);

// Rutas para profesionales (pueden crear y gestionar sus propios reportes)
timeReportsRoutes.post('/', authorize('PROFESIONAL', 'ADMINISTRADOR'), createTimeReport);
timeReportsRoutes.get('/', authorize('PROFESIONAL', 'DIRECTOR', 'CONTABILIDAD', 'ADMINISTRADOR'), getTimeReports);
timeReportsRoutes.get('/:id', authorize('PROFESIONAL', 'DIRECTOR', 'CONTABILIDAD', 'ADMINISTRADOR'), getTimeReportById);
timeReportsRoutes.put('/:id', authorize('PROFESIONAL', 'ADMINISTRADOR'), updateTimeReport);
timeReportsRoutes.delete('/:id', authorize('PROFESIONAL', 'ADMINISTRADOR'), deleteTimeReport);
timeReportsRoutes.post('/:id/send', authorize('PROFESIONAL', 'ADMINISTRADOR'), sendForApproval);
