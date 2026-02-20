import nodemailer from 'nodemailer';
import prisma from '../utils/prismaClient';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

/**
 * Configura el transportador de email
 */
function createTransporter(): nodemailer.Transporter {
  const config: EmailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_PORT === '465',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Sistema de Tiempos <noreply@sistema-tiempos.com>'
  };

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass
    }
  });
}

/**
 * Obtiene el director del empleado
 */
async function getEmployeeDirector(employeeId: string): Promise<{ email: string; name: string } | null> {
  const hierarchy = await prisma.user_hierarchy.findFirst({
    where: { employee_id: employeeId },
    include: {
      director: {
        select: {
          email: true,
          first_name: true,
          last_name: true
        }
      }
    }
  });

  if (!hierarchy || !hierarchy.director) {
    return null;
  }

  return {
    email: hierarchy.director.email,
    name: `${hierarchy.director.first_name} ${hierarchy.director.last_name}`
  };
}

/**
 * Obtiene información del empleado
 */
async function getEmployeeInfo(employeeId: string): Promise<{ email: string; name: string } | null> {
  const user = await prisma.users.findUnique({
    where: { id: employeeId },
    select: {
      email: true,
      first_name: true,
      last_name: true
    }
  });

  if (!user) {
    return null;
  }

  return {
    email: user.email,
    name: `${user.first_name} ${user.last_name}`
  };
}

/**
 * Envía email de notificación
 */
async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  // Si no hay configuración de email, solo loguear
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('📧 Email no configurado. Notificación:', { to, subject });
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'Sistema de Tiempos <noreply@sistema-tiempos.com>',
      to,
      subject,
      html
    });
    console.log(`✅ Email enviado a: ${to}`);
  } catch (error) {
    console.error('❌ Error enviando email:', error);
    // No lanzar error para no interrumpir el flujo principal
  }
}

/**
 * Notifica cuando un reporte es enviado a aprobación
 */
export async function notifyReportSent(reportId: string, employeeId: string): Promise<void> {
  const director = await getEmployeeDirector(employeeId);
  if (!director) {
    console.log('⚠️  No se encontró director para el empleado:', employeeId);
    return;
  }

  const report = await prisma.time_reports.findUnique({
    where: { id: reportId },
    include: {
      users: {
        select: {
          first_name: true,
          last_name: true,
          employee_id: true
        }
      }
    }
  });

  if (!report) return;

  const subject = `Nuevo Reporte de Tiempo Pendiente de Aprobación - ${report.report_date.toLocaleDateString()}`;
  const html = `
    <h2>Nuevo Reporte de Tiempo Pendiente de Aprobación</h2>
    <p>Estimado/a ${director.name},</p>
    <p>El empleado <strong>${report.users.first_name} ${report.users.last_name}</strong> (${report.users.employee_id}) ha enviado un reporte de tiempo para su aprobación.</p>
    <p><strong>Fecha del reporte:</strong> ${report.report_date.toLocaleDateString()}</p>
    <p><strong>Total de horas:</strong> ${report.total_hours}</p>
    <p>Por favor, revise y apruebe el reporte en el sistema.</p>
    <p>Saludos,<br>Sistema de Reporte de Tiempo</p>
  `;

  await sendEmail(director.email, subject, html);
}

/**
 * Notifica cuando un reporte es aprobado
 */
export async function notifyReportApproved(reportId: string, employeeId: string): Promise<void> {
  const employee = await getEmployeeInfo(employeeId);
  if (!employee) return;

  const report = await prisma.time_reports.findUnique({
    where: { id: reportId }
  });

  if (!report) return;

  const subject = `Reporte de Tiempo Aprobado - ${report.report_date.toLocaleDateString()}`;
  const html = `
    <h2>Reporte de Tiempo Aprobado</h2>
    <p>Estimado/a ${employee.name},</p>
    <p>Su reporte de tiempo del <strong>${report.report_date.toLocaleDateString()}</strong> ha sido aprobado.</p>
    <p><strong>Total de horas:</strong> ${report.total_hours}</p>
    <p>El reporte ha sido enviado a contabilidad para procesamiento.</p>
    <p>Saludos,<br>Sistema de Reporte de Tiempo</p>
  `;

  await sendEmail(employee.email, subject, html);
}

/**
 * Notifica cuando un reporte es rechazado
 */
export async function notifyReportRejected(
  reportId: string,
  employeeId: string,
  rejectionReason: string
): Promise<void> {
  const employee = await getEmployeeInfo(employeeId);
  if (!employee) return;

  const report = await prisma.time_reports.findUnique({
    where: { id: reportId }
  });

  if (!report) return;

  const subject = `Reporte de Tiempo Rechazado - ${report.report_date.toLocaleDateString()}`;
  const html = `
    <h2>Reporte de Tiempo Rechazado</h2>
    <p>Estimado/a ${employee.name},</p>
    <p>Su reporte de tiempo del <strong>${report.report_date.toLocaleDateString()}</strong> ha sido rechazado.</p>
    <p><strong>Motivo del rechazo:</strong></p>
    <p style="background-color: #f5f5f5; padding: 10px; border-left: 3px solid #d32f2f;">${rejectionReason}</p>
    <p>Por favor, revise el reporte, realice las correcciones necesarias y vuelva a enviarlo para aprobación.</p>
    <p>Saludos,<br>Sistema de Reporte de Tiempo</p>
  `;

  await sendEmail(employee.email, subject, html);
}

/**
 * Notifica cuando un reporte es devuelto para corrección
 */
export async function notifyReportReturned(
  reportId: string,
  employeeId: string,
  comments: string
): Promise<void> {
  const employee = await getEmployeeInfo(employeeId);
  if (!employee) return;

  const report = await prisma.time_reports.findUnique({
    where: { id: reportId }
  });

  if (!report) return;

  const subject = `Reporte de Tiempo Devuelto para Corrección - ${report.report_date.toLocaleDateString()}`;
  const html = `
    <h2>Reporte de Tiempo Devuelto para Corrección</h2>
    <p>Estimado/a ${employee.name},</p>
    <p>Su reporte de tiempo del <strong>${report.report_date.toLocaleDateString()}</strong> ha sido devuelto para corrección.</p>
    <p><strong>Comentarios:</strong></p>
    <p style="background-color: #f5f5f5; padding: 10px; border-left: 3px solid #ff9800;">${comments}</p>
    <p>Por favor, revise los comentarios, realice las correcciones necesarias y vuelva a enviarlo para aprobación.</p>
    <p>Saludos,<br>Sistema de Reporte de Tiempo</p>
  `;

  await sendEmail(employee.email, subject, html);
}
