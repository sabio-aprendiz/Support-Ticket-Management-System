import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/context/ApiContext';

export function useUsers(role = 'AGENT,ADMIN') {
  const { users } = useApi();

  return useQuery({
    queryKey: ['users', { role }],
    queryFn: () => users.list(role),
    select: (response) => response.data,
  });
}
