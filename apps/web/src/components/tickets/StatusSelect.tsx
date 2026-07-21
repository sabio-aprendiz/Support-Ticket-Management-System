import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import { getAllowedTransitions, Status } from '@stms/shared';
import type { Status as StatusType } from '@stms/shared';
import { useRole } from '@/hooks/useRole';

interface StatusSelectProps {
  currentStatus: StatusType;
  value: StatusType;
  onChange: (status: StatusType) => void;
  disabled?: boolean;
}

export function StatusSelect({
  currentStatus,
  value,
  onChange,
  disabled = false,
}: StatusSelectProps) {
  const { isCustomer } = useRole();

  let options = getAllowedTransitions(currentStatus);

  if (isCustomer) {
    options =
      currentStatus === Status.OPEN ? [Status.CANCELLED] : [];
  }

  const handleChange = (event: SelectChangeEvent<string>) => {
    onChange(event.target.value as StatusType);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 180 }} disabled={disabled || options.length === 0}>
      <InputLabel id="status-select-label">Status</InputLabel>
      <Select
        labelId="status-select-label"
        label="Status"
        value={value}
        onChange={handleChange}
      >
        <MenuItem value={currentStatus}>{currentStatus.replace('_', ' ')} (current)</MenuItem>
        {options.map((status) => (
          <MenuItem key={status} value={status}>
            {status.replace('_', ' ')}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
