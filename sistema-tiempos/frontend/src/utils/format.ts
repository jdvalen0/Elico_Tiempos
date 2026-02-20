import { format as formatDate, formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * Formatea una fecha a formato legible
 */
export const formatDateReadable = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return formatDate(dateObj, 'dd/MM/yyyy', { locale: es })
}

/**
 * Formatea una fecha y hora
 */
export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return formatDate(dateObj, 'dd/MM/yyyy HH:mm', { locale: es })
}

/**
 * Formatea tiempo relativo (hace X tiempo)
 */
export const formatRelativeTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return formatDistanceToNow(dateObj, { addSuffix: true, locale: es })
}

/**
 * Formatea horas a formato legible
 */
export const formatHours = (hours: number): string => {
  return `${hours.toFixed(2)}h`
}

/**
 * Formatea moneda colombiana
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

/**
 * Formatea número con separadores
 */
export const formatNumber = (number: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(number)
}
