import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import { useAuth } from '@/context/AuthContext';

export function UserSwitcher() {
  const { currentUser, demoUsers, setCurrentUserId } = useAuth();

  const handleChange = (event: SelectChangeEvent<string>) => {
    setCurrentUserId(event.target.value);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 220 }}>
      <InputLabel id="user-switcher-label">Demo User</InputLabel>
      <Select
        labelId="user-switcher-label"
        label="Demo User"
        value={currentUser?.id ?? ''}
        onChange={handleChange}
      >
        {demoUsers.map((user) => (
          <MenuItem key={user.id} value={user.id}>
            {user.name} ({user.role})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
