import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';
import type { UserProfile } from '../services/api';
import {
  IS_DEMO_MODE,
  authenticateDemoUser,
  clearDemoSession,
  getDemoSession,
} from '../services/demoMode';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; full_name: string; password: string; organization: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(IS_DEMO_MODE ? null : getStoredToken());
  const [loading, setLoading] = useState<boolean>(IS_DEMO_MODE ? Boolean(getDemoSession()) : Boolean(getStoredToken()));

  useEffect(() => {
    if (IS_DEMO_MODE) {
      const demoSession = getDemoSession();
      if (demoSession) {
        setUser(demoSession.user);
      }
      setToken(null);
      setLoading(false);
      return;
    }

    const existing = getStoredToken();
    if (!existing) {
      setLoading(false);
      return;
    }
    api.auth
      .me()
      .then((u) => {
        setUser(u);
        setToken(existing);
      })
      .catch(() => {
        setStoredToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    if (IS_DEMO_MODE) {
      const demoSession = authenticateDemoUser(email, password);
      setToken(null);
      setUser(demoSession.user);
      return;
    }

    const res = await api.auth.login(email, password);
    setStoredToken(res.access_token);
    setToken(res.access_token);
    setUser(res.user);
  };

  const register = async (payload: { email: string; full_name: string; password: string; organization: string }) => {
    if (IS_DEMO_MODE) {
      throw new Error('Account registration is disabled in Demo Mode. Use the demo account provided.');
    }
    const res = await api.auth.register(payload);
    setStoredToken(res.access_token);
    setToken(res.access_token);
    setUser(res.user);
  };

  const logout = () => {
    if (IS_DEMO_MODE) {
      clearDemoSession();
      setToken(null);
      setUser(null);
      return;
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isDemoMode: IS_DEMO_MODE, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
