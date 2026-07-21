import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getMeRequest, loginRequest, registerRequest } from '@/api/auth';
import type { RegisterInput } from '@stms/shared';
import { TOKEN_STORAGE_KEY } from '@/constants/auth';
import type { UserSummary } from '@/types/api';

export interface AuthTestOverrides {
  currentUser: UserSummary;
  token?: string | null;
}

interface AuthContextValue {
  currentUser: UserSummary | null;
  userId: string | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function AuthProvider({
  children,
  testOverrides,
}: {
  children: ReactNode;
  testOverrides?: AuthTestOverrides;
}) {
  const [token, setToken] = useState<string | null>(() =>
    testOverrides ? (testOverrides.token ?? 'test-token') : readStoredToken(),
  );
  const [currentUser, setCurrentUser] = useState<UserSummary | null>(
    testOverrides?.currentUser ?? null,
  );
  const [isLoading, setIsLoading] = useState(!testOverrides && Boolean(readStoredToken()));

  useEffect(() => {
    if (testOverrides) {
      return;
    }

    if (!token) {
      setCurrentUser(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    void getMeRequest(token)
      .then((user) => {
        if (!cancelled) {
          setCurrentUser(user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [testOverrides, token]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setCurrentUser(result.user);
    setIsLoading(false);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const result = await registerRequest(input);
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setCurrentUser(result.user);
    setIsLoading(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setCurrentUser(null);
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      userId: currentUser?.id ?? null,
      token,
      isAuthenticated: Boolean(currentUser && token),
      isLoading,
      login,
      register,
      logout,
    }),
    [currentUser, token, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
