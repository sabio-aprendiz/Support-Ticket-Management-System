import { useState } from 'react';
import { Typography } from '@mui/material';
import { TicketList } from '@/components/tickets/TicketList';
import { useTickets } from '@/hooks/useTickets';
import type { TicketListFilters } from '@/types/api';

export function TicketListPage() {
  const [filters, setFilters] = useState<TicketListFilters>({
    page: 1,
    limit: 20,
  });

  const query = useTickets(filters);

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Tickets
      </Typography>
      <TicketList filters={filters} onFiltersChange={setFilters} query={query} />
    </>
  );
}
