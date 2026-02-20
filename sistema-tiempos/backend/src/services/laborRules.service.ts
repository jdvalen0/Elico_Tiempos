/**
 * Servicio de Reglas Laborales — Colombia 2026
 * 
 * Legislación aplicada:
 * - Ley 2466 de 2025: Jornada nocturna desde 19:00, recargos dominicales/festivos progresivos
 * - Ley 2101 de 2021: Reducción gradual jornada (44h hasta Jul 2026, luego 42h)
 * - CST Arts. 159, 160, 161, 168, 169, 179, 180
 * 
 * Los recargos son ACUMULATIVOS: nocturno + dominical se suman.
 */

import prisma from '../utils/prismaClient';
import { checkIfHoliday as isHoliday } from './holidays.service';

// =====================================================
// INTERFACES
// =====================================================

export interface LaborRules {
  maxDailyHours: number;
  maxWeeklyHours: number;
  maxDailyOvertime: number;
  maxWeeklyOvertime: number;
  recargoNocturno: number;
  recargoDominical: number;
  recargoFestivo: number;
  recargoNocturnoDominical: number;
  recargoNocturnoFestivo: number;
  recargoExtraDiurna: number;
  recargoExtraNocturna: number;
  recargoExtraDiurnaDominicalFestiva: number;
  recargoExtraNocturnaDominicalFestiva: number;
  nightShiftStart: number;
  nightShiftEnd: number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface NightShiftResult {
  isNight: boolean;
  nightHours: number;
  dayHours: number;
  totalHours: number;
}

export interface RecargoResult {
  percentage: number;
  amount: number;
  description: string;
}

// =====================================================
// OBTENER PARÁMETROS LABORALES
// =====================================================

export async function getLaborParameters(): Promise<LaborRules> {
  const params = await prisma.labor_parameters.findMany({
    where: { is_active: true }
  });

  const paramMap: Record<string, number> = {};
  params.forEach((p: any) => {
    paramMap[p.parameter_key] = parseFloat(p.parameter_value.toString());
  });

  return {
    maxDailyHours: paramMap['MAX_DAILY_HOURS'] || 8,
    maxWeeklyHours: paramMap['MAX_WEEKLY_HOURS'] || 44,
    maxDailyOvertime: paramMap['MAX_DAILY_OVERTIME'] || 2,
    maxWeeklyOvertime: paramMap['MAX_WEEKLY_OVERTIME'] || 12,
    recargoNocturno: paramMap['RECARGO_NOCTURNO'] || 35,
    recargoDominical: paramMap['RECARGO_DOMINICAL'] || 80,
    recargoFestivo: paramMap['RECARGO_FESTIVO'] || 80,
    recargoNocturnoDominical: paramMap['RECARGO_NOCTURNO_DOMINICAL'] || 115,
    recargoNocturnoFestivo: paramMap['RECARGO_NOCTURNO_FESTIVO'] || 115,
    recargoExtraDiurna: paramMap['RECARGO_EXTRA_DIURNA'] || 25,
    recargoExtraNocturna: paramMap['RECARGO_EXTRA_NOCTURNA'] || 75,
    recargoExtraDiurnaDominicalFestiva: paramMap['RECARGO_EXTRA_DIURNA_DOMINICAL_FESTIVA'] || 105,
    recargoExtraNocturnaDominicalFestiva: paramMap['RECARGO_EXTRA_NOCTURNA_DOMINICAL_FESTIVA'] || 155,
    nightShiftStart: paramMap['NIGHT_SHIFT_START'] || 19,
    nightShiftEnd: paramMap['NIGHT_SHIFT_END'] || 6,
  };
}

// =====================================================
// CÁLCULO DE HORAS NOCTURNAS (Ley 2466/2025: 19:00 - 06:00)
// =====================================================

/**
 * Calcula cuántas horas del rango [startTime, endTime] son nocturnas.
 * Jornada nocturna: 19:00 (7PM) a 06:00 (6AM) según Ley 2466/2025.
 * 
 * Retorna las horas nocturnas y diurnas proporcionales.
 */
export function calculateNightHours(
  startTime: string | null,
  endTime: string | null,
  nightStart: number = 19,
  nightEnd: number = 6
): NightShiftResult {
  if (!startTime || !endTime) {
    return { isNight: false, nightHours: 0, dayHours: 0, totalHours: 0 };
  }

  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);

  let startMinutes = startH * 60 + (startM || 0);
  let endMinutes = endH * 60 + (endM || 0);

  // Si endTime <= startTime, el turno cruza medianoche
  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60;
  }

  const totalMinutes = endMinutes - startMinutes;
  const nightStartMinutes = nightStart * 60;       // 19:00 = 1140
  const nightEndMinutes = nightEnd * 60;            // 06:00 = 360

  let nightMinutes = 0;

  // Iterar minuto a minuto para mayor precisión con cruces de medianoche
  for (let m = startMinutes; m < endMinutes; m++) {
    const minuteOfDay = m % (24 * 60);
    // Nocturno si >= 19:00 (1140) O < 06:00 (360)
    if (minuteOfDay >= nightStartMinutes || minuteOfDay < nightEndMinutes) {
      nightMinutes++;
    }
  }

  const nightHours = nightMinutes / 60;
  const dayHours = (totalMinutes - nightMinutes) / 60;

  return {
    isNight: nightMinutes > 0,
    nightHours: Math.round(nightHours * 100) / 100,
    dayHours: Math.round(dayHours * 100) / 100,
    totalHours: Math.round((totalMinutes / 60) * 100) / 100
  };
}

/**
 * Determina si un rango horario tiene horas nocturnas.
 * Wrapper simplificado para retrocompatibilidad.
 */
export function isNightShift(
  startTime: string | null,
  endTime: string | null,
  nightStart: number = 19,
  nightEnd: number = 6
): boolean {
  return calculateNightHours(startTime, endTime, nightStart, nightEnd).isNight;
}

// =====================================================
// VERIFICACIÓN DE DOMINGO Y FESTIVO
// =====================================================

export function isSundayDate(date: Date): boolean {
  return date.getDay() === 0;
}

// =====================================================
// CÁLCULO DE RECARGO (ACUMULATIVO — Ley 2466/2025)
// =====================================================

/**
 * Calcula el recargo aplicable a un tipo de hora.
 * 
 * Los recargos son ACUMULATIVOS según la ley colombiana:
 * Ejemplo: Hora ordinaria nocturna en domingo = 35% + 80% = 115%
 * 
 * @param hourType - Tipo de hora reportada
 * @param reportDate - Fecha del reporte
 * @param startTime - Hora de inicio (formato HH:MM)
 * @param endTime - Hora de fin (formato HH:MM)
 * @param baseHourValue - Valor base de la hora (1 para porcentaje puro)
 * @returns RecargoResult con porcentaje, monto y descripción
 */
export async function calculateRecargo(
  hourType: string,
  _reportDate: Date,
  startTime: string | null,
  endTime: string | null,
  baseHourValue: number = 1
): Promise<RecargoResult> {
  const rules = await getLaborParameters();
  // const holiday = await isHoliday(reportDate); // Unused in this function scope currently, but logic uses it inside switch if needed? 
  // Actually, calculateRecargo logic uses 'holiday' variable.
  // The lint said 'holiday' is declared but never read at line 193.
  // Looking at the code: const holiday = await isHoliday(reportDate); 
  // It IS used in the case 'FESTIVA' logic? 
  // "case 'FESTIVA': if (nightInfo.isNight) ... else ... percentage = rules.recargoFestivo..."
  // It seems it is NOT used to determine IF it is a holiday, but relies on the input hourType.
  // However, in the 'validateTimeReport' it is used.
  // In `calculateRecargo`, `holiday` and `sunday` are calculated but strictly speaking the `hourType` passed determines the flow.
  // But wait, `isHoliday` is NOT used in `calculateRecargo` body.
  // Let's remove them if they are truly unused.

  const nightInfo = calculateNightHours(startTime, endTime, rules.nightShiftStart, rules.nightShiftEnd);

  let percentage = 0;
  let description = '';

  switch (hourType) {
    case 'ORDINARIA':
      percentage = 0;
      description = 'Hora ordinaria diurna';
      break;

    case 'NOCTURNA':
      percentage = rules.recargoNocturno; // 35%
      description = `Hora ordinaria nocturna (${percentage}%)`;
      break;

    case 'EXTRA_DIURNA':
      percentage = rules.recargoExtraDiurna; // 25%
      description = `Hora extra diurna (${percentage}%)`;
      break;

    case 'EXTRA_NOCTURNA':
      percentage = rules.recargoExtraNocturna; // 75%
      description = `Hora extra nocturna (${percentage}%)`;
      break;

    case 'DOMINICAL':
      if (nightInfo.isNight) {
        // Dominical nocturna = acumulada
        percentage = rules.recargoNocturnoDominical; // 115% (35+80)
        description = `Hora dominical nocturna acumulada (${percentage}%)`;
      } else {
        percentage = rules.recargoDominical; // 80%
        description = `Hora dominical diurna (${percentage}%)`;
      }
      break;

    case 'FESTIVA':
      if (nightInfo.isNight) {
        // Festiva nocturna = acumulada
        percentage = rules.recargoNocturnoFestivo; // 115% (35+80)
        description = `Hora festiva nocturna acumulada (${percentage}%)`;
      } else {
        percentage = rules.recargoFestivo; // 80%
        description = `Hora festiva diurna (${percentage}%)`;
      }
      break;

    case 'NOCTURNA_DOMINICAL':
      percentage = rules.recargoNocturnoDominical; // 115%
      description = `Hora nocturna dominical (${percentage}%)`;
      break;

    case 'NOCTURNA_FESTIVA':
      percentage = rules.recargoNocturnoFestivo; // 115%
      description = `Hora nocturna festiva (${percentage}%)`;
      break;

    case 'EXTRA_DIURNA_DOMINICAL_FESTIVA':
      percentage = rules.recargoExtraDiurnaDominicalFestiva; // 105%
      description = `Hora extra diurna dominical/festiva (${percentage}%)`;
      break;

    case 'EXTRA_NOCTURNA_DOMINICAL_FESTIVA':
      percentage = rules.recargoExtraNocturnaDominicalFestiva; // 155%
      description = `Hora extra nocturna dominical/festiva (${percentage}%)`;
      break;

    default:
      percentage = 0;
      description = `Tipo de hora no reconocido: ${hourType}`;
  }

  const amount = baseHourValue * (percentage / 100);

  return {
    percentage,
    amount: Math.round(amount * 100) / 100,
    description
  };
}

// =====================================================
// VALIDACIÓN DE REPORTE DE TIEMPO
// =====================================================

/**
 * Valida un reporte de tiempo contra las reglas laborales colombianas.
 * 
 * Validaciones implementadas:
 * 1. Límite diario de horas ordinarias (8h)
 * 2. Límite diario de horas extras (2h)
 * 3. Límite semanal de horas (44h/42h según período)
 * 4. Límite semanal de extras (12h)
 * 5. Coherencia entre tipo de hora, fecha y horario
 */
export async function validateTimeReport(
  userId: string,
  reportDate: Date,
  details: Array<{ hourType: string; hours: number; startTime?: string; endTime?: string }>
): Promise<ValidationResult> {
  const rules = await getLaborParameters();
  const errors: string[] = [];
  const warnings: string[] = [];

  // ---- VALIDACIÓN DIARIA ----

  const totalDailyHours = details.reduce((sum: number, d: any) => sum + parseFloat(d.hours.toString()), 0);
  const totalDailyOvertime = details
    .filter((d: any) => d.hourType.includes('EXTRA'))
    .reduce((sum: number, d: any) => sum + parseFloat(d.hours.toString()), 0);

  const totalOrdinaryHours = totalDailyHours - totalDailyOvertime;

  // Validación: Horas ordinarias no pueden exceder el máximo diario (8h)
  if (totalOrdinaryHours > rules.maxDailyHours) {
    errors.push(
      `Las horas ordinarias (${totalOrdinaryHours}h) exceden el límite diario de ${rules.maxDailyHours}h. El excedente debe reportarse como horas extras.`
    );
  }

  // Máximo diario: horas ordinarias + extras
  if (totalDailyHours > rules.maxDailyHours + rules.maxDailyOvertime) {
    errors.push(
      `La jornada diaria excede el máximo permitido: ${rules.maxDailyHours}h ordinarias + ${rules.maxDailyOvertime}h extras = ${rules.maxDailyHours + rules.maxDailyOvertime}h total`
    );
  }

  // Máximo extras diarias
  if (totalDailyOvertime > rules.maxDailyOvertime) {
    errors.push(`Las horas extras diarias (${totalDailyOvertime}h) exceden el máximo permitido: ${rules.maxDailyOvertime}h`);
  }

  // ---- VALIDACIÓN SEMANAL (Ley 2101/2021) ----

  const weekStart = new Date(reportDate);
  weekStart.setDate(reportDate.getDate() - reportDate.getDay()); // Domingo
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  try {
    // Consultar reportes existentes de la semana para el mismo usuario
    const weeklyReports = await prisma.time_reports.findMany({
      where: {
        user_id: userId,
        report_date: {
          gte: weekStart,
          lte: weekEnd
        },
        status: {
          not: 'RECHAZADO'
        }
      },
      include: {
        time_report_details: true
      }
    });

    // Calcular horas ya reportadas en la semana (excluyendo el reporte actual si existe)
    let weeklyTotalHours = 0;
    let weeklyOvertimeHours = 0;

    weeklyReports.forEach((report: any) => {
      // No contar el día actual (se sumará con el nuevo reporte)
      const reportDateStr = new Date(report.report_date).toISOString().split('T')[0];
      const currentDateStr = reportDate.toISOString().split('T')[0];
      if (reportDateStr !== currentDateStr) {
        report.time_report_details.forEach((detail: any) => {
          weeklyTotalHours += parseFloat(detail.hours.toString());
          if (detail.hour_type.includes('EXTRA')) {
            weeklyOvertimeHours += parseFloat(detail.hours.toString());
          }
        });
      }
    });

    // Sumar horas del reporte actual
    weeklyTotalHours += totalDailyHours;
    weeklyOvertimeHours += totalDailyOvertime;

    // Validar máximo semanal (44h o 42h según período - Ley 2101/2021)
    if (weeklyTotalHours > rules.maxWeeklyHours + rules.maxWeeklyOvertime) {
      errors.push(
        `Las horas semanales totales (${weeklyTotalHours.toFixed(1)}h) exceden el máximo legal: ${rules.maxWeeklyHours}h ordinarias + ${rules.maxWeeklyOvertime}h extras = ${rules.maxWeeklyHours + rules.maxWeeklyOvertime}h (Ley 2101/2021)`
      );
    }

    // Validar máximo extras semanales
    if (weeklyOvertimeHours > rules.maxWeeklyOvertime) {
      errors.push(
        `Las horas extras semanales (${weeklyOvertimeHours.toFixed(1)}h) exceden el máximo permitido: ${rules.maxWeeklyOvertime}h`
      );
    }

    // Warning si se acerca al límite
    if (weeklyTotalHours > rules.maxWeeklyHours && weeklyTotalHours <= rules.maxWeeklyHours + rules.maxWeeklyOvertime) {
      warnings.push(
        `Horas semanales (${weeklyTotalHours.toFixed(1)}h) superan la jornada ordinaria de ${rules.maxWeeklyHours}h. Incluye horas extras.`
      );
    }
  } catch (error) {
    // Si hay error al consultar la BD, agregar warning pero no bloquear
    warnings.push('No se pudo validar el límite semanal de horas. Verifique manualmente.');
  }

  // ---- VALIDACIÓN DE COHERENCIA DE TIPO DE HORA ----

  const holiday = await isHoliday(reportDate);
  const sunday = isSundayDate(reportDate);

  for (const detail of details) {
    // Si reporta DOMINICAL pero no es domingo
    if (detail.hourType === 'DOMINICAL' && !sunday && !holiday) {
      warnings.push(`Se reportan horas dominicales pero la fecha ${reportDate.toISOString().split('T')[0]} no es domingo ni festivo`);
    }

    // Si reporta FESTIVA pero no es festivo
    if (detail.hourType === 'FESTIVA' && !holiday) {
      warnings.push(`Se reportan horas festivas pero la fecha ${reportDate.toISOString().split('T')[0]} no está registrada como festivo`);
    }

    // Si reporta NOCTURNA pero el horario no es nocturno
    if (detail.hourType.includes('NOCTURNA') && detail.startTime && detail.endTime) {
      const nightInfo = calculateNightHours(detail.startTime, detail.endTime, 19, 6);
      if (!nightInfo.isNight) {
        warnings.push(`Se reportan horas nocturnas pero el horario ${detail.startTime}-${detail.endTime} no incluye jornada nocturna (19:00-06:00)`);
      }
    }
  }

  // ---- WARNINGS ----

  if (totalDailyHours > rules.maxDailyHours) {
    warnings.push(`La jornada diaria (${totalDailyHours}h) excede las ${rules.maxDailyHours}h ordinarias. Incluye horas extras.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}
