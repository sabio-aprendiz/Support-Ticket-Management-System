import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import { PRIORITIES } from '@stms/shared';

interface PrioritySelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
}

export function PrioritySelect({
  value,
  onChange,
  disabled = false,
  label = 'Priority',
}: PrioritySelectProps) {
  const handleChange = (event: SelectChangeEvent<string>) => {
    onChange(event.target.value);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 160 }} disabled={disabled}>
      <InputLabel id="priority-select-label">{label}</InputLabel>
      <Select labelId="priority-select-label" label={label} value={value} onChange={handleChange}>
        {PRIORITIES.map((priority) => (
          <MenuItem key={priority} value={priority}>
            {priority}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
