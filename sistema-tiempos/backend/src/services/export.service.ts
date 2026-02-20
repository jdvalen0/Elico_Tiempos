import { format } from 'date-fns';
import prisma from '../utils/prismaClient';

interface ExportOptions {
  startDate: Date;
  endDate: Date;
  format: 'csv' | 'excel' | 'json';
  consolidationType?: 'center_cost' | 'project' | 'employee' | 'period';
}

/**
 * Genera archivo CSV para nómina
 */
export async function generatePayrollCSV(options: ExportOptions): Promise<string> {
  const reports = await prisma.time_reports.findMany({
    where: {
      status: 'APROBADO',
      report_date: {
        gte: options.startDate,
        lte: options.endDate
      }
    },
    include: {
      users: {
        select: {
          employee_id: true,
          first_name: true,
          last_name: true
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

  // Encabezados CSV
  const headers = [
    'Empleado ID',
    'Nombre',
    'Fecha',
    'Proyecto',
    'Centro de Costo',
    'Tipo de Hora',
    'Horas',
    'Recargo %',
    'Recargo Monto',
    'Total'
  ];

  const rows: string[] = [headers.join(',')];

  reports.forEach((report: any) => {
    report.time_report_details.forEach((detail: any) => {
      const hours = parseFloat(detail.hours.toString());
      const recargoAmount = parseFloat(detail.recargo_amount.toString());
      const total = hours + recargoAmount;

      const row = [
        report.users.employee_id || '',
        `"${report.users.first_name} ${report.users.last_name}"`,
        format(report.report_date, 'yyyy-MM-dd'),
        `"${detail.projects.name}"`,
        `"${detail.centers_cost.name}"`,
        detail.hour_type,
        hours.toFixed(2),
        parseFloat(detail.recargo_percentage.toString()).toFixed(2),
        recargoAmount.toFixed(2),
        total.toFixed(2)
      ].join(',');

      rows.push(row);
    });
  });

  return rows.join('\n');
}

/**
 * Genera archivo JSON para nómina
 */
export async function generatePayrollJSON(options: ExportOptions): Promise<any[]> {
  const reports = await prisma.time_reports.findMany({
    where: {
      status: 'APROBADO',
      report_date: {
        gte: options.startDate,
        lte: options.endDate
      }
    },
    include: {
      users: {
        select: {
          employee_id: true,
          first_name: true,
          last_name: true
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

  const payrollData: any[] = [];

  reports.forEach((report: any) => {
    report.time_report_details.forEach((detail: any) => {
      payrollData.push({
        employeeId: report.users.employee_id,
        employeeName: `${report.users.first_name} ${report.users.last_name}`,
        date: format(report.report_date, 'yyyy-MM-dd'),
        project: detail.projects.name,
        centerCost: detail.centers_cost.name,
        hourType: detail.hour_type,
        hours: parseFloat(detail.hours.toString()),
        recargoPercentage: parseFloat(detail.recargo_percentage.toString()),
        recargoAmount: parseFloat(detail.recargo_amount.toString()),
        total: parseFloat(detail.hours.toString()) + parseFloat(detail.recargo_amount.toString())
      });
    });
  });

  return payrollData;
}

/**
 * Genera reporte contable consolidado
 */
export async function generateAccountingReport(options: ExportOptions): Promise<any> {
  const consolidation = await prisma.time_report_details.groupBy({
    by: ['center_cost_id', 'project_id', 'hour_type'],
    where: {
      time_reports: {
        status: 'APROBADO',
        report_date: {
          gte: options.startDate,
          lte: options.endDate
        }
      }
    },
    _sum: {
      hours: true,
      recargo_amount: true
    },
    _count: {
      id: true
    }
  });

  // Enriquecer con información
  const enriched = await Promise.all(
    consolidation.map(async (item: any) => {
      const [centerCost, project] = await Promise.all([
        prisma.centers_cost.findUnique({ where: { id: item.center_cost_id } }),
        prisma.projects.findUnique({ where: { id: item.project_id } })
      ]);

      return {
        centerCost: {
          id: item.center_cost_id,
          code: centerCost?.code,
          name: centerCost?.name
        },
        project: {
          id: item.project_id,
          code: project?.code,
          name: project?.name
        },
        hourType: item.hour_type,
        totalHours: parseFloat(item._sum.hours?.toString() || '0'),
        totalRecargos: parseFloat(item._sum.recargo_amount?.toString() || '0'),
        totalCost: parseFloat(item._sum.hours?.toString() || '0') + parseFloat(item._sum.recargo_amount?.toString() || '0'),
        count: item._count.id
      };
    })
  );

  return {
    period: {
      start: format(options.startDate, 'yyyy-MM-dd'),
      end: format(options.endDate, 'yyyy-MM-dd')
    },
    generatedAt: new Date().toISOString(),
    consolidation: enriched,
    summary: {
      totalHours: enriched.reduce((sum: number, item: any) => sum + item.totalHours, 0),
      totalRecargos: enriched.reduce((sum: number, item: any) => sum + item.totalRecargos, 0),
      totalCost: enriched.reduce((sum: number, item: any) => sum + item.totalCost, 0)
    }
  };
}

/**
 * Genera reporte mensual consolidado
 */
export async function generateMonthlyReport(year: number, month: number): Promise<any> {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);

  // Consolidación por centro de costo
  const byCenterCost = await prisma.time_report_details.groupBy({
    by: ['center_cost_id', 'hour_type'],
    where: {
      time_reports: {
        status: 'APROBADO',
        report_date: {
          gte: startDate,
          lte: endDate
        }
      }
    },
    _sum: {
      hours: true,
      recargo_amount: true
    }
  });

  // Consolidación por proyecto
  const byProject = await prisma.time_report_details.groupBy({
    by: ['project_id', 'hour_type'],
    where: {
      time_reports: {
        status: 'APROBADO',
        report_date: {
          gte: startDate,
          lte: endDate
        }
      }
    },
    _sum: {
      hours: true,
      recargo_amount: true
    }
  });

  // Consolidación por empleado
  const reports = await prisma.time_reports.findMany({
    where: {
      status: 'APROBADO',
      report_date: {
        gte: startDate,
        lte: endDate
      }
    },
    include: {
      users: {
        select: {
          employee_id: true,
          first_name: true,
          last_name: true
        }
      },
      time_report_details: true
    }
  });

  const byEmployee: Record<string, any> = {};
  reports.forEach((report: any) => {
    const key = report.user_id;
    if (!byEmployee[key]) {
      byEmployee[key] = {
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
      byEmployee[key].totalHours += hours;
      byEmployee[key].totalRecargos += recargos;

      if (!byEmployee[key].byHourType[detail.hour_type]) {
        byEmployee[key].byHourType[detail.hour_type] = { hours: 0, recargos: 0 };
      }
      byEmployee[key].byHourType[detail.hour_type].hours += hours;
      byEmployee[key].byHourType[detail.hour_type].recargos += recargos;
    });
  });

  // Enriquecer centros de costo y proyectos
  const enrichedCenterCost = await Promise.all(
    byCenterCost.map(async (item: any) => {
      const centerCost = await prisma.centers_cost.findUnique({
        where: { id: item.center_cost_id }
      });
      return {
        centerCost: {
          code: centerCost?.code,
          name: centerCost?.name
        },
        hourType: item.hour_type,
        totalHours: parseFloat(item._sum.hours?.toString() || '0'),
        totalRecargos: parseFloat(item._sum.recargo_amount?.toString() || '0')
      };
    })
  );

  const enrichedProjects = await Promise.all(
    byProject.map(async (item: any) => {
      const project = await prisma.projects.findUnique({
        where: { id: item.project_id }
      });
      return {
        project: {
          code: project?.code,
          name: project?.name
        },
        hourType: item.hour_type,
        totalHours: parseFloat(item._sum.hours?.toString() || '0'),
        totalRecargos: parseFloat(item._sum.recargo_amount?.toString() || '0')
      };
    })
  );

  return {
    period: {
      year,
      month,
      monthName: format(startDate, 'MMMM yyyy')
    },
    generatedAt: new Date().toISOString(),
    byCenterCost: enrichedCenterCost,
    byProject: enrichedProjects,
    byEmployee: Object.values(byEmployee),
    summary: {
      totalEmployees: Object.keys(byEmployee).length,
      totalHours: Object.values(byEmployee).reduce((sum: number, emp: any) => sum + emp.totalHours, 0),
      totalRecargos: Object.values(byEmployee).reduce((sum: number, emp: any) => sum + emp.totalRecargos, 0)
    }
  };
}
