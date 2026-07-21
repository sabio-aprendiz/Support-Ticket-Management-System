import { type ReactElement, type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { theme } from '@/theme';
import { AuthProvider } from '@/context/AuthContext';
import { ApiProvider } from '@/context/ApiContext';
import { AUTH_STORAGE_KEY, DEFAULT_USER_ID } from '@/constants/demoUsers';

interface RenderAppOptions extends Omit<RenderOptions, 'wrapper'> {
  userId?: string;
  initialRoute?: string;
}

export function renderWithProviders(
  ui: ReactElement,
  { userId = DEFAULT_USER_ID, initialRoute = '/', ...options }: RenderAppOptions = {},
) {
  localStorage.setItem(AUTH_STORAGE_KEY, userId);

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
            <AuthProvider>
              <ApiProvider>{children}</ApiProvider>
            </AuthProvider>
          </MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}
