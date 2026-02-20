import { Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prismaClient';
import { format, startOfISOWeek } from 'date-fns';

export const consolidateByCenterCost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = {
      status: 'APROBADO'
    };

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate as string);
      if (endDate) where.report_date.lte = new Date(endDate as string);
    }

    const consolidation = await prisma.time_report_details.groupBy({
      by: ['center_cost_id', 'hour_type'],
      where: {
        time_reports: where
      },
      _sum: {
        hours: true,
        recargo_amount: true
      },
      _count: {
        id: true
      }
    });

    // Enriquecer con información de centros de costo
    const enriched = await Promise.all(
      consolidation.map(async (item: any) => {
        const centerCost = await prisma.centers_cost.findUnique({
          where: { id: item.center_cost_id }
        });

        return {
          centerCostId: item.center_cost_id,
          centerCostCode: centerCost?.code,
          centerCostName: centerCost?.name,
          hourType: item.hour_type,
          totalHours: item._sum.hours,
          totalRecargos: item._sum.recargo_amount,
          count: item._count.id
        };
      })
    );

    res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const consolidateByProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = {
      status: 'APROBADO'
    };

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate as string);
      if (endDate) where.report_date.lte = new Date(endDate as string);
    }

    const consolidation = await prisma.time_report_details.groupBy({
      by: ['project_id', 'hour_type'],
      where: {
        time_reports: where
      },
      _sum: {
        hours: true,
        recargo_amount: true
      },
      _count: {
        id: true
      }
    });

    const enriched = await Promise.all(
      consolidation.map(async (item: any) => {
        const project = await prisma.projects.findUnique({
          where: { id: item.project_id }
        });

        return {
          projectId: item.project_id,
          projectCode: project?.code,
          projectName: project?.name,
          hourType: item.hour_type,
          totalHours: item._sum.hours,
          totalRecargos: item._sum.recargo_amount,
          count: item._count.id
        };
      })
    );

    res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const consolidateByEmployee = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    const where: any = {
      status: 'APROBADO'
    };

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate as string);
      if (endDate) where.report_date.lte = new Date(endDate as string);
    }

    const reports = await prisma.time_reports.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            employee_id: true
          }
        },
        time_report_details: true
      }
    });

    // Consolidar por empleado
    const consolidation: Record<string, any> = {};

    reports.forEach((report: any) => {
      const userId = report.user_id;
      if (!consolidation[userId]) {
        consolidation[userId] = {
          userId: report.users.id,
          employeeId: report.users.employee_id,
          employeeName: `${report.users.first_name} ${report.users.last_name}`,
          totalHours: 0,
          totalRecargos: 0,
          byHourType: {}
        };
      }

      report.time_report_details.forEach((detail: any) => {
        const hours = parseFloat(detail.hours.toString());
        const recargos = parseFloat(detail.recargo_amount.toString());

        consolidation[userId].totalHours += hours;
        consolidation[userId].totalRecargos += recargos;

        if (!consolidation[userId].byHourType[detail.hour_type]) {
          consolidation[userId].byHourType[detail.hour_type] = {
            hours: 0,
            recargos: 0
          };
        }

        consolidation[userId].byHourType[detail.hour_type].hours += hours;
        consolidation[userId].byHourType[detail.hour_type].recargos += recargos;
      });
    });

    res.json(Object.values(consolidation));
  } catch (error) {
    next(error);
  }
};

export const consolidateByPeriod = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { period = 'monthly', startDate, endDate } = req.query;

    const where: any = {
      status: 'APROBADO'
    };

    if (startDate || endDate) {
      where.report_date = {};
      if (startDate) where.report_date.gte = new Date(startDate as string);
      if (endDate) where.report_date.lte = new Date(endDate as string);
    }

    const reports = await prisma.time_reports.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            employee_id: true
          }
        },
        time_report_details: true
      },
      orderBy: {
        report_date: 'asc'
      }
    });

    // Consolidar por período y empleado
    const consolidation: Record<string, any> = {};

    reports.forEach((report: any) => {
      const reportDate = new Date(report.report_date);
      let periodKey = '';

      // Determinar la llave del período
      if (period === 'weekly') {
        const weekStart = startOfISOWeek(reportDate);
        periodKey = format(weekStart, 'yyyy-MM-dd');
      } else if (period === 'biweekly') {
        const day = reportDate.getDate();
        const month = format(reportDate, 'yyyy-MM');
        // Quincena 1 (1-15) o 2 (16-fin)
        periodKey = day <= 15 ? `${month}-Q1` : `${month}-Q2`;
      } else {
        // monthly default
        periodKey = format(reportDate, 'yyyy-MM');
      }

      const userId = report.user_id;
      const key = `${periodKey}_${userId}`;

      if (!consolidation[key]) {
        consolidation[key] = {
          period: periodKey,
          userId: report.users.id,
          employeeId: report.users.employee_id,
          employeeName: `${report.users.first_name} ${report.users.last_name}`,
          totalHours: 0,
          totalRecargos: 0,
          details: [] // Para auditoría si se requiere
        };
      }

      report.time_report_details.forEach((detail: any) => {
        const hours = parseFloat(detail.hours.toString());
        const recargos = parseFloat(detail.recargo_amount.toString());

        consolidation[key].totalHours += hours;
        consolidation[key].totalRecargos += recargos;

        // Sumarizar por tipo de hora también sería útil, pero por brevedad sumamos totales
        // Se podría expandir si el frontend lo requiere detallado
      });
    });

    // Ordenar por período
    const result = Object.values(consolidation).sort((a: any, b: any) => a.period.localeCompare(b.period));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const generatePayrollFile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate, format = 'csv' } = req.query;

    if (!startDate || !endDate) {
      throw createError('startDate y endDate son requeridos', 400);
    }

    const { generatePayrollCSV, generatePayrollJSON } = await import('../services/export.service');

    const options = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      format: format as 'csv' | 'excel' | 'json'
    };

    if (format === 'json') {
      const data = await generatePayrollJSON(options);
      res.json(data);
    } else {
      const csv = await generatePayrollCSV(options);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=nomina_${startDate}_${endDate}.csv`);
      res.send(csv);
    }
  } catch (error) {
    next(error);
  }
};

export const generateAccountingReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      throw createError('startDate y endDate son requeridos', 400);
    }

    const { generateAccountingReport: generateReport } = await import('../services/export.service');

    const options = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      format: 'json' as const
    };

    const report = await generateReport(options);
    res.json(report);
  } catch (error) {
    next(error);
  }
};

export const generateMonthlyReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { year, month } = req.query;

    if (!year || !month) {
      throw createError('year y month son requeridos', 400);
    }

    const { generateMonthlyReport: generateReport } = await import('../services/export.service');

    const report = await generateReport(
      parseInt(year as string),
      parseInt(month as string)
    );

    res.json(report);
  } catch (error) {
    next(error);
  }
};
