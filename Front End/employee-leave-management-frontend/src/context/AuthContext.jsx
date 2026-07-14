/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';
import { isAdminRole } from '../utils/roles';
import { isTokenExpired } from '../utils/token';

export const AuthContext = createContext(null);

const readStoredSession = () => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);

    if (!token || !rawUser || isTokenExpired(token)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      return { token: null, user: null };
    }

    return { token, user: JSON.parse(rawUser) };
  } catch {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { token: null, user: null };
  }
};

export function AuthProvider({ children }) {
  const initialSession = useMemo(readStoredSession, []);
  const [token, setToken] = useState(initialSession.token);
  const [user, setUser] = useState(initialSession.user);
  const [loading, setLoading] = useState(false);

  const saveSession = useCallback((data) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data));
    setToken(data.token);
    setUser(data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(
    async (credentials) => {
      setLoading(true);
      try {
        const data = await authService.login(credentials);
        saveSession(data);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [saveSession],
  );

  const register = useCallback(
    async (payload) => {
      setLoading(true);
      try {
        const data = await authService.register(payload);
        saveSession(data);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [saveSession],
  );

  useEffect(() => {
    window.addEventListener('auth:unauthorized', logout);
    return () => window.removeEventListener('auth:unauthorized', logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: isAdminRole(user?.role),
      login,
      register,
      logout,
    }),
    [token, user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
