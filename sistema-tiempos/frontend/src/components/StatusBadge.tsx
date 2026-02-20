import { Chip } from '@mui/material';
import type { ReportStatus } from '../types';

interface StatusBadgeProps {
  status: ReportStatus;
}

const statusColors: Record<ReportStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  BORRADOR: 'default',
  ENVIADO: 'primary',
  APROBADO: 'success',
  RECHAZADO: 'error',
  CERRADO: 'warning'
};

const statusLabels: Record<ReportStatus, string> = {
  BORRADOR: 'Borrador',
  ENVIADO: 'Enviado',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
  CERRADO: 'Cerrado'
};

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <Chip
      label={statusLabels[status]}
      color={statusColors[status]}
      size="small"
    />
  );
};
