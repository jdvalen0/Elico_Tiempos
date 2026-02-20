import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { validateTimeReport } from '../services/laborRules.service';
import crypto from 'crypto';
import prisma from '../utils/prismaClient';

const rejectSchema = z.object({
  reason: z.string().min(10, 'El motivo de rechazo debe tener al menos 10 caracteres')
});

const returnSchema = z.object({
  comments: z.string().min(10, 'Los comentarios deben tener al menos 10 caracteres')
});

export const getPendingApprovals = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    // Obtener empleados del director
    const teamMembers = await prisma.user_hierarchy.findMany({
      where: { director_id: req.user.id },
      select: { employee_id: true }
    });

    const teamIds = teamMembers.map((t: any) => t.employee_id);

    // Obtener reportes pendientes del equipo
    const pendingReports = await prisma.time_reports.findMany({
      where: {
        user_id: { in: teamIds },
        status: 'ENVIADO'
      },
      include: {
        users: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            employee_id: true
          }
        },
        time_report_details: {
          include: {
            projects: true,
            centers_cost: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json(pendingReports);
  } catch (error) {
    next(error);
  }
};

export const approveReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;
    const clientIp = req.ip || req.headers['x-forwarded-for'] || 'unknown';

    // Obtener reporte
    const report = await prisma.time_reports.findUnique({
      where: { id },
      include: {
        time_report_details: true,
        users: {
          include: {
            user_hierarchy_employee: {
              where: { director_id: req.user!.id }
            }
          }
        }
      }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Validar que el director tenga permiso sobre este empleado
    if (report.user_id !== req.user!.id) {
      const isDirector = (report as any).users.user_hierarchy_employee.some((h: any) => h.director_id === req.user!.id);
      if (!isDirector && !req.user.roles.includes('ADMINISTRADOR')) {
        throw createError('No tiene permiso para aprobar este reporte', 403);
      }
    }

    // Validar que esté en estado ENVIADO
    if (report.status !== 'ENVIADO') {
      throw createError('Solo se pueden aprobar reportes en estado ENVIADO', 400);
    }

    // Validar reglas laborales
    const validation = await validateTimeReport(
      report.user_id,
      report.report_date,
      (report as any).time_report_details.map((d: any) => ({
        hourType: d.hour_type,
        hours: parseFloat(d.hours.toString()),
        startTime: d.start_time || undefined,
        endTime: d.end_time || undefined
      }))
    );

    if (!validation.isValid) {
      throw createError(`Validación fallida: ${validation.errors.join(', ')}`, 400);
    }

    // Generar hash de aprobación
    const hashData = `${report.id}${report.user_id}${report.report_date.toISOString()}${report.status}${req.user.id}${new Date().toISOString()}`;
    const approvalHash = crypto.createHash('sha256').update(hashData).digest('hex');

    // Aprobar reporte
    const approvedReport = await prisma.$transaction(async (tx: any) => {
      // Actualizar reporte
      const updated = await tx.time_reports.update({
        where: { id },
        data: {
          status: 'APROBADO',
          approval_hash: approvalHash,
          approved_by: req.user!.id,
          approved_at: new Date(),
          approval_ip: clientIp
        },
        include: {
          users: {
            select: {
              first_name: true,
              last_name: true,
              email: true
            }
          },
          time_report_details: {
            include: {
              projects: true,
              centers_cost: true
            }
          }
        }
      });

      // Registrar en historial
      await tx.approval_history.create({
        data: {
          time_report_id: id,
          action: 'APPROVED',
          performed_by: req.user!.id,
          ip_address: clientIp,
          previous_status: 'ENVIADO',
          new_status: 'APROBADO'
        }
      });

      return updated;
    });

    // Enviar notificación al empleado
    try {
      const { notifyReportApproved } = await import('../services/notification.service');
      await notifyReportApproved(id, report.user_id);
    } catch (error) {
      console.error('Error enviando notificación:', error);
    }

    res.json(approvedReport);
  } catch (error) {
    next(error);
  }
};

export const rejectReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;
    const { reason } = rejectSchema.parse(req.body);
    const clientIp = req.ip || req.headers['x-forwarded-for'] || 'unknown';

    // Obtener reporte
    const report = await prisma.time_reports.findUnique({
      where: { id },
      include: {
        users: {
          include: {
            user_hierarchy_employee: {
              where: { director_id: req.user!.id }
            }
          }
        }
      }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Validar permisos
    if (report.user_id !== req.user!.id) {
      const isDirector = (report as any).users.user_hierarchy_employee.some((h: any) => h.director_id === req.user!.id);
      if (!isDirector && !req.user.roles.includes('ADMINISTRADOR')) {
        throw createError('No tiene permiso para rechazar este reporte', 403);
      }
    }

    // Validar estado
    if (report.status !== 'ENVIADO') {
      throw createError('Solo se pueden rechazar reportes en estado ENVIADO', 400);
    }

    // Rechazar reporte
    const rejectedReport = await prisma.$transaction(async (tx: any) => {
      const updated = await tx.time_reports.update({
        where: { id },
        data: {
          status: 'RECHAZADO',
          rejected_by: req.user!.id,
          rejected_at: new Date(),
          rejection_reason: reason
        },
        include: {
          users: {
            select: {
              first_name: true,
              last_name: true,
              email: true
            }
          }
        }
      });

      // Registrar en historial
      await tx.approval_history.create({
        data: {
          time_report_id: id,
          action: 'REJECTED',
          performed_by: req.user!.id,
          ip_address: clientIp,
          comments: reason,
          previous_status: 'ENVIADO',
          new_status: 'RECHAZADO'
        }
      });

      return updated;
    });

    // Enviar notificación al empleado con motivo
    try {
      const { notifyReportRejected } = await import('../services/notification.service');
      await notifyReportRejected(id, report.user_id, reason);
    } catch (error) {
      console.error('Error enviando notificación:', error);
    }

    res.json(rejectedReport);
  } catch (error) {
    next(error);
  }
};

export const returnForCorrection = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;
    const { comments } = returnSchema.parse(req.body);
    const clientIp = req.ip || req.headers['x-forwarded-for'] || 'unknown';

    // Obtener reporte
    const report = await prisma.time_reports.findUnique({
      where: { id },
      include: {
        users: {
          include: {
            user_hierarchy_employee: {
              where: { director_id: req.user!.id }
            }
          }
        }
      }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Validar permisos
    if (report.user_id !== req.user!.id) {
      const isDirector = (report as any).users.user_hierarchy_employee.some((h: any) => h.director_id === req.user!.id);
      if (!isDirector && !req.user.roles.includes('ADMINISTRADOR')) {
        throw createError('No tiene permiso para devolver este reporte', 403);
      }
    }

    // Validar estado
    if (report.status !== 'ENVIADO') {
      throw createError('Solo se pueden devolver reportes en estado ENVIADO', 400);
    }

    // Devolver a borrador
    const returnedReport = await prisma.$transaction(async (tx: any) => {
      const updated = await tx.time_reports.update({
        where: { id },
        data: {
          status: 'BORRADOR'
        },
        include: {
          users: {
            select: {
              first_name: true,
              last_name: true,
              email: true
            }
          }
        }
      });

      // Registrar en historial
      await tx.approval_history.create({
        data: {
          time_report_id: id,
          action: 'RETURNED',
          performed_by: req.user!.id,
          ip_address: clientIp,
          comments: comments,
          previous_status: 'ENVIADO',
          new_status: 'BORRADOR'
        }
      });

      return updated;
    });

    // Enviar notificación al empleado
    try {
      const { notifyReportReturned } = await import('../services/notification.service');
      await notifyReportReturned(id, report.user_id, comments);
    } catch (error) {
      console.error('Error enviando notificación:', error);
    }

    res.json(returnedReport);
  } catch (error) {
    next(error);
  }
};
