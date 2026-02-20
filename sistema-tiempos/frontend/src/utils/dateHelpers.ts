import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * Obtiene el primer día del mes actual
 */
export const getFirstDayOfMonth = (date: Date = new Date()): Date => {
  return startOfMonth(date)
}

/**
 * Obtiene el último día del mes actual
 */
export const getLastDayOfMonth = (date: Date = new Date()): Date => {
  return endOfMonth(date)
}

/**
 * Obtiene el primer día de la semana actual
 */
export const getFirstDayOfWeek = (date: Date = new Date()): Date => {
  return startOfWeek(date, { weekStartsOn: 1 }) // Lunes
}

/**
 * Obtiene el último día de la semana actual
 */
export const getLastDayOfWeek = (date: Date = new Date()): Date => {
  return endOfWeek(date, { weekStartsOn: 1 }) // Domingo
}

/**
 * Formatea una fecha para usar en inputs de tipo date (YYYY-MM-DD)
 */
export const formatDateInput = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return format(dateObj, 'yyyy-MM-dd')
}

/**
 * Formatea una fecha para mostrar (DD/MM/YYYY)
 */
export const formatDateDisplay = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return format(dateObj, 'dd/MM/yyyy', { locale: es })
}

/**
 * Formatea una fecha con hora (DD/MM/YYYY HH:mm)
 */
export const formatDateTimeDisplay = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return format(dateObj, 'dd/MM/yyyy HH:mm', { locale: es })
}

/**
 * Obtiene el nombre del mes en español
 */
export const getMonthName = (date: Date = new Date()): string => {
  return format(date, 'MMMM', { locale: es })
}

/**
 * Obtiene el nombre del día de la semana en español
 */
export const getDayName = (date: Date = new Date()): string => {
  return format(date, 'EEEE', { locale: es })
}

/**
 * Verifica si una fecha es hoy
 */
export const isToday = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return isSameDay(dateObj, new Date())
}

/**
 * Obtiene un rango de fechas (últimos N días)
 */
export const getDateRange = (days: number): { start: Date; end: Date } => {
  const end = new Date()
  const start = addDays(end, -days)
  return { start, end }
}

/**
 * Obtiene el rango del mes actual
 */
export const getCurrentMonthRange = (): { start: Date; end: Date } => {
  return {
    start: getFirstDayOfMonth(),
    end: getLastDayOfMonth()
  }
}

/**
 * Obtiene el rango de la semana actual
 */
export const getCurrentWeekRange = (): { start: Date; end: Date } => {
  return {
    start: getFirstDayOfWeek(),
    end: getLastDayOfWeek()
  }
}
