import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, getMe } from '@workspace/api-client-react';
import { setAuthTokenGetter } from '@workspace/api-client-react';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('heartmade_token');
      if (token) {
        setAuthTokenGetter(() => localStorage.getItem('heartmade_token'));
        try {
          const userData = await getMe();
          setUser(userData);
        } catch (err) {
          localStorage.removeItem('heartmade_token');
          setAuthTokenGetter(() => null);
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('heartmade_token', token);
    setAuthTokenGetter(() => localStorage.getItem('heartmade_token'));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('heartmade_token');
    setAuthTokenGetter(() => null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login,
      logout,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};