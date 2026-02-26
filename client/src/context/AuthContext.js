import React, { createContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setLogoutCallback } from '../api/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // Register logout callback with api interceptor
  useEffect(() => {
    setLogoutCallback(logout);
  }, [logout]);

  // Load stored auth on app mount
  const loadStoredAuth = useCallback(async () => {
    try {
      const [storedToken, storedUser] = await AsyncStorage.multiGet(['token', 'user']);
      const tokenValue = storedToken[1];
      const userValue = storedUser[1];

      if (tokenValue && userValue) {
        setToken(tokenValue);
        setUser(JSON.parse(userValue));
        setIsAuthenticated(true);
      }
    } catch (err) {
      console.error('Failed to load stored auth:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

  const login = useCallback(async (tokenValue, userData) => {
    await AsyncStorage.multiSet([
      ['token', tokenValue],
      ['user', JSON.stringify(userData)],
    ]);
    setToken(tokenValue);
    setUser(userData);
    setIsAuthenticated(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
