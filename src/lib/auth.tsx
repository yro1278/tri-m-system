import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { apiLogin, apiFetch, getStoredUser, setStoredUser, clearToken } from './api';

interface User {
  id: number;
  name: string;
  username?: string | null;
  email: string;
  phone?: string | null;
  role: string;
  department: string;
  avatar_url?: string | null;
  created_at?: string | null;
  last_login?: string | null;
}

interface AuthCtx {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  isAuthenticated: false,
  login: async () => {},
  logout: async () => {},
  updateUser: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = getStoredUser();
    return stored && localStorage.getItem('token') ? stored : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiLogin(email, password);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    clearToken();
    setUser(null);
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* Best-effort server-side logout */ }
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      setStoredUser(next);
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
