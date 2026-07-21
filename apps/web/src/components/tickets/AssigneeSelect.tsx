import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import { useUsers } from '@/hooks/useUsers';

interface AssigneeSelectProps {
  value: string;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

export function AssigneeSelect({ value, onChange, disabled = false }: AssigneeSelectProps) {
  const { data: users = [], isLoading } = useUsers('AGENT,ADMIN');

  const handleChange = (event: SelectChangeEvent<string>) => {
    const nextValue = event.target.value;
    onChange(nextValue === '' ? null : nextValue);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 200 }} disabled={disabled || isLoading}>
      <InputLabel id="assignee-select-label">Assignee</InputLabel>
      <Select
        labelId="assignee-select-label"
        label="Assignee"
        value={value}
        onChange={handleChange}
      >
        <MenuItem value="">Unassigned</MenuItem>
        {users.map((user) => (
          <MenuItem key={user.id} value={user.id}>
            {user.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
