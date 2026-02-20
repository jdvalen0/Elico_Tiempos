import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { validateTimeReport, calculateRecargo } from '../services/laborRules.service';
import prisma from '../utils/prismaClient';

const timeReportSchema = z.object({
  reportDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  observations: z.string().optional(),
  details: z.array(z.object({
    projectId: z.string().uuid(),
    centerCostId: z.string().uuid(),
    hourType: z.enum([
      'ORDINARIA',
      'NOCTURNA',
      'EXTRA_DIURNA',
      'EXTRA_NOCTURNA',
      'DOMINICAL',
      'FESTIVA',
      'NOCTURNA_DOMINICAL',
      'NOCTURNA_FESTIVA',
      'EXTRA_DIURNA_DOMINICAL_FESTIVA',
      'EXTRA_NOCTURNA_DOMINICAL_FESTIVA'
    ]),
    hours: z.number().positive(),
    startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    endTime: z.string().regex(/^\d{2}:\d{2}$/).optional()
  })).min(1)
});

export const createTimeReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const data = timeReportSchema.parse(req.body);
    const reportDate = new Date(data.reportDate);

    // Validar que no exista un reporte aprobado para la misma fecha
    const existingApproved = await prisma.time_reports.findFirst({
      where: {
        user_id: req.user.id,
        report_date: reportDate,
        status: 'APROBADO'
      }
    });

    if (existingApproved) {
      throw createError('Ya existe un reporte aprobado para esta fecha', 400);
    }

    // Calcular total de horas
    const totalHours = data.details.reduce((sum, d) => sum + d.hours, 0);

    // Crear reporte
    const timeReport = await prisma.time_reports.create({
      data: {
        user_id: req.user.id,
        report_date: reportDate,
        status: 'BORRADOR',
        total_hours: totalHours,
        observations: data.observations,
        time_report_details: {
          create: await Promise.all(data.details.map(async (detail: any) => {
            // Calcular recargo (valor base de hora ordinaria = 1, se ajusta según parámetros)
            const baseHourValue = 1; // Mantenemos 1 por diseño actual (sin salarios en BD). Futuro: Parametrizar.
            const recargo = await calculateRecargo(
              detail.hourType,
              reportDate,
              detail.startTime || null,
              detail.endTime || null,
              baseHourValue
            );

            return {
              project_id: detail.projectId,
              center_cost_id: detail.centerCostId,
              hour_type: detail.hourType,
              hours: detail.hours,
              start_time: detail.startTime ? new Date(`${data.reportDate}T${detail.startTime}:00`) : null,
              end_time: detail.endTime ? new Date(`${data.reportDate}T${detail.endTime}:00`) : null,
              recargo_percentage: recargo.percentage,
              recargo_amount: recargo.amount * detail.hours
            };
          }))
        }
      },
      include: {
        time_report_details: {
          include: {
            projects: true,
            centers_cost: true
          }
        }
      }
    });

    res.status(201).json(timeReport);
  } catch (error) {
    next(error);
  }
};

export const getTimeReports = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { status, startDate, endDate, userId } = req.query;
    const userRoles = req.user.roles;

    let where: any = {};

    // Profesionales solo ven sus propios reportes
    if (userRoles.includes('PROFESIONAL') && !userRoles.includes('ADMINISTRADOR')) {
      where.user_id = req.user.id;
    }

    // Directores ven reportes de su equipo
    if (userRoles.includes('DIRECTOR') && !userRoles.includes('ADMINISTRADOR')) {
      const teamMembers = await prisma.user_hierarchy.findMany({
        where: { director_id: req.user.id },
        select: { employee_id: true }
      });
      const teamIds = teamMembers.map((t: any) => t.employee_id);
      teamIds.push(req.user.id); // Incluir sus propios reportes
      where.user_id = { in: teamIds };
    }

    // Contabilidad solo ve aprobados
    if (userRoles.includes('CONTABILIDAD') && !userRoles.includes('ADMINISTRADOR')) {
      where.status = 'APROBADO';
    }

    // Filtros adicionales
    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate as string);
      if (endDate) where.report_date.lte = new Date(endDate as string);
    }

    if (userId && (userRoles.includes('ADMINISTRADOR') || userRoles.includes('DIRECTOR'))) {
      where.user_id = userId;
    }

    const reports = await prisma.time_reports.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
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
      },
      orderBy: {
        report_date: 'desc'
      }
    });

    res.json(reports);
  } catch (error) {
    next(error);
  }
};

export const getTimeReportById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;
    const userRoles = req.user.roles;

    const report = await prisma.time_reports.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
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
        },
        approval_history: {
          orderBy: {
            performed_at: 'desc'
          },
          include: {
            users: {
              select: {
                first_name: true,
                last_name: true
              }
            }
          }
        }
      }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Validar permisos
    if (userRoles.includes('PROFESIONAL') && report.user_id !== req.user.id) {
      throw createError('Access denied', 403);
    }

    if (userRoles.includes('CONTABILIDAD') && report.status !== 'APROBADO') {
      throw createError('Access denied', 403);
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
};

export const updateTimeReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;
    const data = timeReportSchema.partial().parse(req.body);

    const existingReport = await prisma.time_reports.findUnique({
      where: { id }
    });

    if (!existingReport) {
      throw createError('Report not found', 404);
    }

    // Solo el creador puede editar
    if (existingReport.user_id !== req.user.id) {
      throw createError('Access denied', 403);
    }

    // Solo se puede editar si está en BORRADOR
    if (existingReport.status !== 'BORRADOR') {
      throw createError('Solo se pueden editar reportes en estado BORRADOR', 400);
    }

    const updateData: any = {};

    if (data.reportDate) {
      updateData.report_date = new Date(data.reportDate);
    }

    if (data.observations !== undefined) {
      updateData.observations = data.observations;
    }

    if (data.details) {
      // Eliminar detalles existentes y crear nuevos
      await prisma.time_report_details.deleteMany({
        where: { time_report_id: id }
      });

      const reportDate = updateData.report_date || existingReport.report_date;
      const totalHours = data.details.reduce((sum, d) => sum + d.hours, 0);
      updateData.total_hours = totalHours;

      updateData.time_report_details = {
        create: await Promise.all(data.details.map(async (detail: any) => {
          const baseHourValue = 1;
          const recargo = await calculateRecargo(
            detail.hourType,
            reportDate,
            detail.startTime || null,
            detail.endTime || null,
            baseHourValue
          );

          return {
            project_id: detail.projectId,
            center_cost_id: detail.centerCostId,
            hour_type: detail.hourType,
            hours: detail.hours,
            start_time: detail.startTime || null,
            end_time: detail.endTime || null,
            recargo_percentage: recargo.percentage,
            recargo_amount: recargo.amount * detail.hours
          };
        }))
      };
    }

    const updatedReport = await prisma.time_reports.update({
      where: { id },
      data: updateData,
      include: {
        time_report_details: {
          include: {
            projects: true,
            centers_cost: true
          }
        }
      }
    });

    res.json(updatedReport);
  } catch (error) {
    next(error);
  }
};

export const deleteTimeReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;

    const report = await prisma.time_reports.findUnique({
      where: { id }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Solo el creador puede eliminar
    if (report.user_id !== req.user.id) {
      throw createError('Access denied', 403);
    }

    // Solo se puede eliminar si está en BORRADOR
    if (report.status !== 'BORRADOR') {
      throw createError('Solo se pueden eliminar reportes en estado BORRADOR', 400);
    }

    await prisma.time_reports.delete({
      where: { id }
    });

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const sendForApproval = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;

    const report = await prisma.time_reports.findUnique({
      where: { id },
      include: {
        time_report_details: true
      }
    });

    if (!report) {
      throw createError('Report not found', 404);
    }

    // Solo el creador puede enviar
    if (report.user_id !== req.user.id) {
      throw createError('Access denied', 403);
    }

    // Solo se puede enviar si está en BORRADOR
    if (report.status !== 'BORRADOR') {
      throw createError('Solo se pueden enviar reportes en estado BORRADOR', 400);
    }

    // Validar que tenga detalles
    if (!report.time_report_details || report.time_report_details.length === 0) {
      throw createError('El reporte debe tener al menos un detalle de horas', 400);
    }

    // Validar reglas laborales
    const validation = await validateTimeReport(
      report.user_id,
      report.report_date,
      report.time_report_details.map((d: any) => ({
        hourType: d.hour_type,
        hours: parseFloat(d.hours.toString()),
        startTime: d.start_time || undefined,
        endTime: d.end_time || undefined
      }))
    );

    if (!validation.isValid) {
      throw createError(`Validación fallida: ${validation.errors.join(', ')}`, 400);
    }

    // Cambiar estado a ENVIADO
    const updatedReport = await prisma.time_reports.update({
      where: { id },
      data: {
        status: 'ENVIADO'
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

    // Enviar notificación al director
    try {
      const { notifyReportSent } = await import('../services/notification.service');
      await notifyReportSent(id, report.user_id);
    } catch (error) {
      console.error('Error enviando notificación:', error);
      // No fallar si la notificación falla
    }

    res.json(updatedReport);
  } catch (error) {
    next(error);
  }
};
