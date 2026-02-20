/**
 * Utilidades de validación para el frontend
 */

/**
 * Valida un email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Valida que una cadena no esté vacía
 */
export const isNotEmpty = (value: string | null | undefined): boolean => {
  return value !== null && value !== undefined && value.trim().length > 0
}

/**
 * Valida que un número sea positivo
 */
export const isPositiveNumber = (value: number): boolean => {
  return value > 0
}

/**
 * Valida que un número esté en un rango
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max
}

/**
 * Valida horas (0-24)
 */
export const isValidHours = (hours: number): boolean => {
  return isInRange(hours, 0, 24)
}

/**
 * Valida que una fecha sea válida
 */
export const isValidDate = (date: Date | null | undefined): boolean => {
  return date !== null && date !== undefined && !isNaN(date.getTime())
}

/**
 * Valida que una fecha no sea futura
 */
export const isNotFutureDate = (date: Date): boolean => {
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return date <= today
}

/**
 * Valida que una fecha no sea muy antigua (ej: no más de 1 año)
 */
export const isNotTooOld = (date: Date, maxDays: number = 365): boolean => {
  const today = new Date()
  const diffTime = today.getTime() - date.getTime()
  const diffDays = diffTime / (1000 * 60 * 60 * 24)
  return diffDays <= maxDays
}

/**
 * Valida formato de hora (HH:mm)
 */
export const isValidTimeFormat = (time: string): boolean => {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  return timeRegex.test(time)
}

/**
 * Valida que una hora de inicio sea anterior a la hora de fin
 */
export const isValidTimeRange = (startTime: string, endTime: string): boolean => {
  if (!startTime || !endTime) return true // Opcional
  
  const [startHours, startMinutes] = startTime.split(':').map(Number)
  const [endHours, endMinutes] = endTime.split(':').map(Number)
  
  const startTotal = startHours * 60 + startMinutes
  const endTotal = endHours * 60 + endMinutes
  
  return startTotal < endTotal
}

/**
 * Valida longitud mínima
 */
export const hasMinLength = (value: string, minLength: number): boolean => {
  return value.length >= minLength
}

/**
 * Valida longitud máxima
 */
export const hasMaxLength = (value: string, maxLength: number): boolean => {
  return value.length <= maxLength
}

/**
 * Valida que la suma de horas no exceda un máximo diario
 */
export const validateDailyHoursLimit = (
  hours: number[],
  maxDailyHours: number = 12
): { isValid: boolean; total: number; message?: string } => {
  const total = hours.reduce((sum, h) => sum + h, 0)
  
  if (total > maxDailyHours) {
    return {
      isValid: false,
      total,
      message: `El total de horas (${total.toFixed(2)}h) excede el límite diario de ${maxDailyHours}h`
    }
  }
  
  return { isValid: true, total }
}

/**
 * Valida que un reporte tenga al menos un detalle
 */
export const hasAtLeastOneDetail = (details: any[]): boolean => {
  return details.length > 0 && details.some(d => 
    d.projectId && d.centerCostId && d.hours > 0
  )
}
