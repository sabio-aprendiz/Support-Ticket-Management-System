import { Pagination, Stack } from '@mui/material';
import type { UseQueryResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import type { PaginatedResponse, TicketListFilters, TicketResponse } from '@/types/api';
import { TicketListFiltersBar } from '@/components/tickets/TicketListFilters';
import { TicketCard } from '@/components/tickets/TicketCard';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { getErrorMessage } from '@/utils/errors';

interface TicketListProps {
  filters: TicketListFilters;
  onFiltersChange: (filters: TicketListFilters) => void;
  query: UseQueryResult<PaginatedResponse<TicketResponse>>;
}

export function TicketList({ filters, onFiltersChange, query }: TicketListProps) {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch, isFetching } = query;

  return (
    <>
      <TicketListFiltersBar filters={filters} onChange={onFiltersChange} />

      {isLoading && <LoadingSkeleton />}

      {isError && (
        <ErrorAlert
          message={getErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      )}

      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState onAction={() => navigate('/tickets/new')} />
      )}

      {!isLoading && !isError && data && data.data.length > 0 && (
        <Stack spacing={2}>
          {data.data.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
          {data.meta.totalPages > 1 && (
            <Pagination
              count={data.meta.totalPages}
              page={data.meta.page}
              onChange={(_, page) => onFiltersChange({ ...filters, page })}
              color="primary"
              disabled={isFetching}
              sx={{ alignSelf: 'center', mt: 2 }}
            />
          )}
        </Stack>
      )}
    </>
  );
}
