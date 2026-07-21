import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/context/ApiContext';

export function useTicket(id: string | undefined) {
  const { tickets } = useApi();

  return useQuery({
    queryKey: ['ticket', id],
    queryFn: () => tickets.getById(id!),
    enabled: Boolean(id),
  });
}
