import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '../types';
import { loginApi, logoutApi, LoginResponse } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => void;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('phatnguoi_currentUser');
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      const validRoles = ['ADMIN', 'CSGT', 'NV_VAN_HANH'];
      if (!parsed.vaiTro || !validRoles.includes(parsed.vaiTro)) {
        localStorage.removeItem('phatnguoi_currentUser');
        localStorage.removeItem('auth_token');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const login = useCallback(async (email: string, password: string): Promise<LoginResponse> => {
    const result = await loginApi({ email, password });
    if (result.success && result.user) {
      setUser(result.user);
      localStorage.setItem('phatnguoi_currentUser', JSON.stringify(result.user));
      if (result.token) {
        localStorage.setItem('auth_token', result.token);
      }
    }
    return result;
  }, []);

  const logout = useCallback(async () => {
    await logoutApi().catch(() => {});
    setUser(null);
    localStorage.removeItem('phatnguoi_currentUser');
    localStorage.removeItem('auth_token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
