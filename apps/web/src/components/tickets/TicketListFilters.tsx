import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Stack,
  TextField,
} from '@mui/material';
import { PRIORITIES, STATUSES } from '@stms/shared';
import { useUsers } from '@/hooks/useUsers';
import { useRole } from '@/hooks/useRole';
import type { TicketListFilters } from '@/types/api';

interface TicketListFiltersProps {
  filters: TicketListFilters;
  onChange: (filters: TicketListFilters) => void;
}

export function TicketListFiltersBar({ filters, onChange }: TicketListFiltersProps) {
  const { canUseStaffFilters } = useRole();
  const { data: users = [] } = useUsers('AGENT,ADMIN');

  const updateFilters = (patch: Partial<TicketListFilters>) => {
    onChange({ ...filters, ...patch, page: 1 });
  };

  const handleStatusChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    updateFilters({
      status: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handlePriorityChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    updateFilters({
      priority: typeof value === 'string' ? value.split(',') : value,
    });
  };

  return (
    <Stack spacing={2} sx={{ mb: 3 }}>
      <TextField
        label="Search tickets"
        value={filters.q ?? ''}
        onChange={(event) => updateFilters({ q: event.target.value || undefined })}
        fullWidth
        size="small"
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="status-filter-label">Status</InputLabel>
          <Select
            labelId="status-filter-label"
            multiple
            label="Status"
            value={filters.status ?? []}
            onChange={handleStatusChange}
            renderValue={(selected) => selected.join(', ') || 'All'}
          >
            {STATUSES.map((status) => (
              <MenuItem key={status} value={status}>
                {status.replace('_', ' ')}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {canUseStaffFilters && (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="priority-filter-label">Priority</InputLabel>
            <Select
              labelId="priority-filter-label"
              multiple
              label="Priority"
              value={filters.priority ?? []}
              onChange={handlePriorityChange}
              renderValue={(selected) => selected.join(', ') || 'All'}
            >
              {PRIORITIES.map((priority) => (
                <MenuItem key={priority} value={priority}>
                  {priority}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {canUseStaffFilters && (
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="assignee-filter-label">Assignee</InputLabel>
            <Select
              labelId="assignee-filter-label"
              label="Assignee"
              value={filters.assignedTo ?? ''}
              onChange={(event) =>
                updateFilters({ assignedTo: event.target.value || undefined })
              }
            >
              <MenuItem value="">All</MenuItem>
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Stack>
    </Stack>
  );
}
