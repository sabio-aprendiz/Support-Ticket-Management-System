import { type ReactElement, type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { theme } from '@/theme';
import { AuthProvider } from '@/context/AuthContext';
import { ApiProvider } from '@/context/ApiContext';
import { mockAdmin, mockCustomer } from './mocks';

const USERS_BY_ID = {
  [mockAdmin.id]: mockAdmin,
  [mockCustomer.id]: mockCustomer,
  'a0000002-0002-4002-8002-000000000002': {
    id: 'a0000002-0002-4002-8002-000000000002',
    name: 'Jordan Agent',
    email: 'jordan.agent@stms.demo',
    role: 'AGENT' as const,
  },
};

interface RenderAppOptions extends Omit<RenderOptions, 'wrapper'> {
  userId?: string;
  initialRoute?: string;
}

export function renderWithProviders(
  ui: ReactElement,
  { userId = mockAdmin.id, initialRoute = '/', ...options }: RenderAppOptions = {},
) {
  const currentUser = USERS_BY_ID[userId as keyof typeof USERS_BY_ID] ?? mockAdmin;

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <MemoryRouter initialEntries={[initialRoute]}>
            <AuthProvider testOverrides={{ currentUser }}>
              <ApiProvider>{children}</ApiProvider>
            </AuthProvider>
          </MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}
