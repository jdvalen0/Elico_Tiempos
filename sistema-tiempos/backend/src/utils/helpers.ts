import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

/**
 * Formatea una fecha a string YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Formatea una fecha a string legible
 */
export function formatDateReadable(date: Date): string {
  return format(date, 'dd/MM/yyyy');
}

/**
 * Obtiene el inicio de la semana (domingo)
 */
export function getWeekStart(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 0 });
}

/**
 * Obtiene el fin de la semana (sábado)
 */
export function getWeekEnd(date: Date): Date {
  return endOfWeek(date, { weekStartsOn: 0 });
}

/**
 * Obtiene el inicio del mes
 */
export function getMonthStart(date: Date): Date {
  return startOfMonth(date);
}

/**
 * Obtiene el fin del mes
 */
export function getMonthEnd(date: Date): Date {
  return endOfMonth(date);
}

/**
 * Valida si una fecha está en el rango
 */
export function isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
  return date >= startDate && date <= endDate;
}

/**
 * Calcula la diferencia en horas entre dos horas
 */
export function calculateHoursBetween(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  const startTotal = startHour * 60 + startMin;
  const endTotal = endHour * 60 + endMin;

  let diff = endTotal - startTotal;
  
  // Si cruza medianoche
  if (diff < 0) {
    diff += 24 * 60;
  }

  return diff / 60;
}

/**
 * Genera un hash SHA-256
 */
export function generateHash(data: string): string {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Sanitiza un string para prevenir XSS
 */
export function sanitizeString(str: string): string {
  return str
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Valida formato de email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Genera un código aleatorio
 */
export function generateRandomCode(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Formatea un número a decimal con 2 decimales
 */
export function formatDecimal(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}

/**
 * Redondea un número a 2 decimales
 */
export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}
