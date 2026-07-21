import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { createTicketsApi } from '@/api/tickets';
import { createCommentsApi } from '@/api/comments';
import { createUsersApi } from '@/api/users';

interface ApiContextValue {
  tickets: ReturnType<typeof createTicketsApi>;
  comments: ReturnType<typeof createCommentsApi>;
  users: ReturnType<typeof createUsersApi>;
}

const ApiContext = createContext<ApiContextValue | null>(null);

export function ApiProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const api = useMemo(() => {
    const getAccessToken = () => token;
    return {
      tickets: createTicketsApi(getAccessToken),
      comments: createCommentsApi(getAccessToken),
      users: createUsersApi(getAccessToken),
    };
  }, [token]);

  useEffect(() => {
    void queryClient.invalidateQueries();
  }, [token, queryClient]);

  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
}

export function useApi(): ApiContextValue {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within ApiProvider');
  }
  return context;
}
