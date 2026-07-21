import { Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { TicketDetail } from '@/components/tickets/TicketDetail';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { useTicket } from '@/hooks/useTicket';
import { ApiError } from '@/api/client';
import { getErrorMessage } from '@/utils/errors';

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error, refetch } = useTicket(id);

  if (isLoading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (isError) {
    const isNotFound = error instanceof ApiError && error.status === 404;
    const isForbidden = error instanceof ApiError && error.status === 403;

    return (
      <Stack spacing={2}>
        <Button component={RouterLink} to="/tickets" variant="outlined" sx={{ alignSelf: 'flex-start' }}>
          Back to tickets
        </Button>
        <ErrorAlert
          title={isNotFound ? 'Ticket not found' : isForbidden ? 'Access denied' : 'Error'}
          message={getErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      </Stack>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <Stack spacing={2}>
      <Button component={RouterLink} to="/tickets" variant="outlined" sx={{ alignSelf: 'flex-start' }}>
        Back to tickets
      </Button>
      <Typography variant="h4">{data.title}</Typography>
      <TicketDetail ticket={data} />
    </Stack>
  );
}
