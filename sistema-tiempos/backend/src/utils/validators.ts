import { z } from 'zod';

/**
 * Validador para email
 */
export const emailSchema = z.string().email('Email inválido');

/**
 * Validador para contraseña
 * Mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número
 */
export const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .regex(/[A-Z]/, 'La contraseña debe contener al menos una mayúscula')
  .regex(/[a-z]/, 'La contraseña debe contener al menos una minúscula')
  .regex(/[0-9]/, 'La contraseña debe contener al menos un número');

/**
 * Validador para horas (0-24)
 */
export const hoursSchema = z
  .number()
  .min(0, 'Las horas no pueden ser negativas')
  .max(24, 'Las horas no pueden exceder 24 horas');

/**
 * Validador para fecha
 */
export const dateSchema = z.coerce.date();

/**
 * Validador para UUID
 */
export const uuidSchema = z.string().uuid('ID inválido');

/**
 * Validador para tipo de hora
 */
export const hourTypeSchema = z.enum([
  'ORDINARIA',
  'EXTRA_DIURNA',
  'EXTRA_NOCTURNA',
  'DOMINICAL',
  'FESTIVA',
  'EXTRA_DOMINICAL_FESTIVA'
]);

/**
 * Validador para estado de reporte
 */
export const reportStatusSchema = z.enum([
  'BORRADOR',
  'ENVIADO',
  'APROBADO',
  'RECHAZADO',
  'CERRADO'
]);

/**
 * Validador para crear reporte de tiempo
 */
export const createTimeReportSchema = z.object({
  reportDate: dateSchema,
  observations: z.string().optional(),
  details: z.array(
    z.object({
      projectId: uuidSchema,
      centerCostId: uuidSchema,
      hourType: hourTypeSchema,
      hours: hoursSchema,
      startTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      endTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/).optional()
    })
  ).min(1, 'Debe tener al menos un detalle de horas')
});

/**
 * Validador para login
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'La contraseña es requerida')
});

/**
 * Validador para rechazar reporte
 */
export const rejectReportSchema = z.object({
  reason: z.string().min(10, 'El motivo de rechazo debe tener al menos 10 caracteres')
});

/**
 * Validador para devolver reporte
 */
export const returnReportSchema = z.object({
  comments: z.string().min(10, 'Los comentarios deben tener al menos 10 caracteres')
});
