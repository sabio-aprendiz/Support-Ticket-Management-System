import { Chip } from '@mui/material';
import type { Priority } from '@stms/shared';

const PRIORITY_COLORS: Record<
  Priority,
  'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
> = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'error',
};

interface PriorityChipProps {
  priority: Priority;
  size?: 'small' | 'medium';
}

export function PriorityChip({ priority, size = 'small' }: PriorityChipProps) {
  return (
    <Chip label={priority} color={PRIORITY_COLORS[priority]} size={size} variant="outlined" />
  );
}
