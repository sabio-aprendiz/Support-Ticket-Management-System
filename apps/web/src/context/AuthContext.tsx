import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AUTH_STORAGE_KEY,
  DEFAULT_USER_ID,
  DEMO_USERS,
  type DemoUser,
} from '@/constants/demoUsers';

interface AuthContextValue {
  currentUser: DemoUser | null;
  setCurrentUserId: (userId: string) => void;
  userId: string | null;
  demoUsers: DemoUser[];
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUserId(): string {
  if (typeof window === 'undefined') {
    return DEFAULT_USER_ID;
  }
  return localStorage.getItem(AUTH_STORAGE_KEY) ?? DEFAULT_USER_ID;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string>(() => readStoredUserId());

  const setCurrentUserId = useCallback((nextUserId: string) => {
    setUserId(nextUserId);
    localStorage.setItem(AUTH_STORAGE_KEY, nextUserId);
  }, []);

  const currentUser = useMemo(
    () => DEMO_USERS.find((user) => user.id === userId) ?? null,
    [userId],
  );

  const value = useMemo(
    () => ({
      currentUser,
      setCurrentUserId,
      userId,
      demoUsers: DEMO_USERS,
    }),
    [currentUser, setCurrentUserId, userId],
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
