import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/context/ApiContext';

export function useAgents() {
  const { users } = useApi();

  return useQuery({
    queryKey: ['agents'],
    queryFn: () => users.listAgents(),
  });
}
