import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { clearToken, getToken, setToken } from '../services/api';
import { disconnectSocket } from '../services/socket';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => clearToken()).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onUnauthorized = () => { setUser(null); disconnectSocket(); };
    window.addEventListener('fh:unauthorized', onUnauthorized);
    return () => window.removeEventListener('fh:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async ({ identifier, password, remember }) => {
    const { data } = await api.post('/auth/login', { identifier, password, remember });
    setToken(data.token, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (form) => {
    const { data } = await api.post('/auth/register', form);
    setToken(data.token, false);
    setUser(data.user);
    return data.user;
  }, []);

  const loginWithToken = useCallback((data) => { setToken(data.token, false); setUser(data.user); }, []);

  const logout = useCallback(() => { clearToken(); disconnectSocket(); setUser(null); }, []);

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, loginWithToken }}>{children}</AuthContext.Provider>;
}
