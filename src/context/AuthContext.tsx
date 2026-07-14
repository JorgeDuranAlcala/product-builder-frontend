import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface AuthContextType {
  userId: string;
  setUserId: (id: string) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserIdState] = useState<string>(() => localStorage.getItem('x-user-id') ?? '');

  const setUserId = useCallback((id: string) => {
    setUserIdState(id);
    localStorage.setItem('x-user-id', id);
  }, []);

  return (
    <AuthContext.Provider value={{ userId, setUserId, isAuthenticated: !!userId }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return context;
}
