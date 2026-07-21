import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/context/ApiContext';
import type { TicketListFilters } from '@/types/api';

export function useTickets(filters: TicketListFilters) {
  const { tickets } = useApi();

  return useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => tickets.list(filters),
    enabled: Boolean(filters),
  });
}
