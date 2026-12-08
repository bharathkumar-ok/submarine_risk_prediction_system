import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem('ds_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await authAPI.profile();
      setUser(res.data);
    } catch {
      localStorage.removeItem('ds_access_token');
      localStorage.removeItem('ds_refresh_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (username, password) => {
    const res = await authAPI.login({ username, password });
    localStorage.setItem('ds_access_token', res.data.access);
    localStorage.setItem('ds_refresh_token', res.data.refresh);
    await loadUser();
  };

  const register = async (payload) => {
    await authAPI.register(payload);
    await login(payload.username, payload.password);
  };

  const logout = () => {
    localStorage.removeItem('ds_access_token');
    localStorage.removeItem('ds_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
