import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { getMe, login as loginApi, signup as signupApi } from '../api/endpoints';
import type { AuthUser, UserRole } from '../types/models';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { email: string; password: string; fullName: string; role?: UserRole }) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
  canWrite: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'access_token';
const USER_KEY = 'auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  const persist = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('x-user-id');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    getMe()
      .then((res) => {
        const nextUser: AuthUser = {
          id: res.data.id,
          email: res.data.email,
          fullName: res.data.fullName,
          role: res.data.role,
        };
        localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
        setUser(nextUser);
      })
      .catch(() => logout())
      .finally(() => setIsLoading(false));
  }, [token, logout]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginApi({ email, password });
    persist(res.data.accessToken, res.data.user);
  }, [persist]);

  const signup = useCallback(async (data: {
    email: string;
    password: string;
    fullName: string;
    role?: UserRole;
  }) => {
    const res = await signupApi(data);
    persist(res.data.accessToken, res.data.user);
  }, [persist]);

  const hasRole = useCallback(
    (...roles: UserRole[]) => !!user && (user.role === 'ADMIN' || roles.includes(user.role)),
    [user],
  );

  const canWrite = !!user && user.role !== 'VIEWER';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        signup,
        logout,
        hasRole,
        canWrite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
}
