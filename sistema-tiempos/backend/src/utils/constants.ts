/**
 * Constantes del sistema
 */

/**
 * Roles del sistema
 */
export const ROLES = {
  PROFESIONAL: 'PROFESIONAL',
  DIRECTOR: 'DIRECTOR',
  CONTABILIDAD: 'CONTABILIDAD',
  ADMINISTRADOR: 'ADMINISTRADOR'
} as const;

/**
 * Estados de reporte
 */
export const REPORT_STATUS = {
  BORRADOR: 'BORRADOR',
  ENVIADO: 'ENVIADO',
  APROBADO: 'APROBADO',
  RECHAZADO: 'RECHAZADO',
  CERRADO: 'CERRADO'
} as const;

/**
 * Tipos de hora
 */
export const HOUR_TYPES = {
  ORDINARIA: 'ORDINARIA',
  EXTRA_DIURNA: 'EXTRA_DIURNA',
  EXTRA_NOCTURNA: 'EXTRA_NOCTURNA',
  DOMINICAL: 'DOMINICAL',
  FESTIVA: 'FESTIVA',
  EXTRA_DOMINICAL_FESTIVA: 'EXTRA_DOMINICAL_FESTIVA'
} as const;

/**
 * Acciones de aprobación
 */
export const APPROVAL_ACTIONS = {
  ENVIADO: 'ENVIADO',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  RETURNED: 'RETURNED',
  CLOSED: 'CLOSED'
} as const;

/**
 * Límites legales por defecto (Colombia)
 */
export const DEFAULT_LABOR_LIMITS = {
  MAX_DAILY_HOURS: 8,
  MAX_WEEKLY_HOURS: 48,
  MAX_DAILY_OVERTIME: 2,
  MAX_WEEKLY_OVERTIME: 12,
  NIGHT_SHIFT_START: 22,
  NIGHT_SHIFT_END: 6
} as const;

/**
 * Recargos legales por defecto (Colombia)
 */
export const DEFAULT_SURCHARGES = {
  RECARGO_NOCTURNO: 35,
  RECARGO_DOMINICAL: 75,
  RECARGO_FESTIVO: 75,
  RECARGO_EXTRA_DIURNA: 25,
  RECARGO_EXTRA_NOCTURNA: 75,
  RECARGO_EXTRA_DOMINICAL_FESTIVA: 100
} as const;

/**
 * Configuración de paginación
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
} as const;

/**
 * Configuración de JWT
 */
export const JWT_CONFIG = {
  ACCESS_TOKEN_EXPIRES_IN: '15m',
  REFRESH_TOKEN_EXPIRES_IN: '7d'
} as const;

/**
 * Configuración de seguridad
 */
export const SECURITY = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION_MINUTES: 30,
  BCRYPT_ROUNDS: 12
} as const;
