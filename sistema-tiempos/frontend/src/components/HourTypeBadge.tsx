import { Chip } from '@mui/material';
import type { HourType } from '../types';

interface HourTypeBadgeProps {
  hourType: HourType;
}

const hourTypeLabels: Record<HourType, string> = {
  ORDINARIA: 'Ordinaria',
  EXTRA_DIURNA: 'Extra Diurna',
  EXTRA_NOCTURNA: 'Extra Nocturna',
  DOMINICAL: 'Dominical',
  FESTIVA: 'Festiva',
  EXTRA_DOMINICAL_FESTIVA: 'Extra Dominical/Festiva'
};

export const HourTypeBadge = ({ hourType }: HourTypeBadgeProps) => {
  return (
    <Chip
      label={hourTypeLabels[hourType]}
      size="small"
      variant="outlined"
    />
  );
};
