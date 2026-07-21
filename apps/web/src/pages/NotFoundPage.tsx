import { Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Stack spacing={2} alignItems="center" sx={{ py: 8 }}>
      <Typography variant="h4">Page not found</Typography>
      <Typography color="text.secondary">
        The page you are looking for does not exist.
      </Typography>
      <Button component={RouterLink} to="/tickets" variant="contained">
        Go to tickets
      </Button>
    </Stack>
  );
}
