import { useState, useEffect, useRef, useCallback } from 'react';
import api, { refreshClient } from '../api/axiosInstance';
import AuthContext from './AuthContext';
import setupInterceptors from '../api/axiosInterceptors';
import { jwtDecode } from 'jwt-decode';

const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    try {
      const stored = localStorage.getItem('auth');
      return stored ? JSON.parse(stored) : { user: null, accessToken: null };
    } catch {
      localStorage.removeItem('auth');
      return { user: null, accessToken: null };
    }
  });

  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const refreshTimeoutRef = useRef(null);
  const isLoggedOutRef = useRef(false);

  /** Clear refresh timer */
  const clearRefreshTimer = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  /** Logout */
  const logout = useCallback(async () => {
    isLoggedOutRef.current = true;
    try {
      await api.post('/auth/logout', null, { withCredentials: true });
    } catch {
      /* ignore */
    }
    clearRefreshTimer();
    setAuth({ user: null, accessToken: null });
    localStorage.removeItem('auth');
    delete api.defaults.headers.common['Authorization'];
  }, [clearRefreshTimer]);

  /** Schedule token refresh before expiry */
  const scheduleTokenRefresh = useCallback(
    (token, refreshFn) => {
      try {
        const { exp } = jwtDecode(token);
        const delay = exp * 1000 - Date.now() - 10000;
        if (delay > 0) {
          clearRefreshTimer();
          refreshTimeoutRef.current = setTimeout(() => {
            if (!isLoggedOutRef.current) refreshFn();
          }, delay);
          console.log(
            `⏳ Token refresh scheduled in ${Math.floor(delay / 1000)}s`
          );
        }
      } catch (err) {
        console.error('Token decode error:', err);
      }
    },
    [clearRefreshTimer]
  );

  /** Refresh token — always ends loading state */
  const refreshAccessToken = useCallback(async () => {
    if (isLoggedOutRef.current) {
      setIsAuthLoading(false);
      return null;
    }
    if (window.location.pathname.startsWith('/login')) {
      setIsAuthLoading(false);
      return null;
    }

    try {
      const { data } = await refreshClient.get('/auth/refresh', {
        timeout: 5000,
      });
      const { accessToken, user } = data;
      if (!accessToken || !user) throw new Error('Refresh failed');

      setAuth({ user, accessToken });
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      scheduleTokenRefresh(accessToken, refreshAccessToken);

      return accessToken;
    } catch (err) {
      console.warn('⚠️ Refresh failed:', err.message);
      logout();
      return null;
    } finally {
      setIsAuthLoading(false); // ✅ Always end loading
    }
  }, [logout, scheduleTokenRefresh]);

  /** Login */
  const login = async (email, password) => {
    isLoggedOutRef.current = false;
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { accessToken, user } = data;
      if (!accessToken || !user) throw new Error('Invalid login');

      setAuth({ user, accessToken });
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      scheduleTokenRefresh(accessToken);
    } finally {
      setIsAuthLoading(false);
    }
  };

  /** Setup interceptors once */
  useEffect(() => {
    setupInterceptors(setAuth, logout, refreshAccessToken);
  }, [logout, refreshAccessToken]);

  /** Persist auth in localStorage */
  useEffect(() => {
    localStorage.setItem('auth', JSON.stringify(auth));
  }, [auth]);

  /** Bootstrap auth on mount */
  useEffect(() => {
    const bootstrap = async () => {
      if (auth.accessToken) {
        api.defaults.headers.common[
          'Authorization'
        ] = `Bearer ${auth.accessToken}`;
        scheduleTokenRefresh(auth.accessToken);
        setIsAuthLoading(false);
      } else {
        await refreshAccessToken();
      }
    };
    bootstrap();
    return () => clearRefreshTimer();
  }, [
    auth.accessToken,
    refreshAccessToken,
    scheduleTokenRefresh,
    clearRefreshTimer,
  ]);

  return (
    <AuthContext.Provider
      value={{ auth, setAuth, login, logout, isAuthLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
