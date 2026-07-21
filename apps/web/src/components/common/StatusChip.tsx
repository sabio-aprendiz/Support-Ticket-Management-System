import { Chip } from '@mui/material';
import type { Status } from '@stms/shared';

const STATUS_COLORS: Record<
  Status,
  'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
> = {
  OPEN: 'info',
  IN_PROGRESS: 'primary',
  RESOLVED: 'success',
  CLOSED: 'default',
  CANCELLED: 'error',
};

interface StatusChipProps {
  status: Status;
  size?: 'small' | 'medium';
}

export function StatusChip({ status, size = 'small' }: StatusChipProps) {
  return (
    <Chip
      label={status.replace('_', ' ')}
      color={STATUS_COLORS[status]}
      size={size}
      variant="outlined"
    />
  );
}
