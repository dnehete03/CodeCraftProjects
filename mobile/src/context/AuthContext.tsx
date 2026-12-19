import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '../types/auth.types';
import AuthService from '../services/auth/auth.service';
import StorageService from '../services/storage/storage.service';
import NetworkService from '../services/network/network.service';
import { setUnauthorizedCallback } from '../services/api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: string | null;
  login: (userData: User, token?: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearSessionError: () => void;
  setSessionErrorMsg: (msg: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const clearSessionError = () => setSessionError(null);
  const setSessionErrorMsg = (msg: string | null) => setSessionError(msg);

  const checkAuth = async () => {
    try {
      setIsLoading(true);
      const storedToken = await StorageService.getToken();
      const storedUser = await StorageService.getUser();

      if (storedToken) {
        setToken(storedToken);
        if (storedUser) {
          setUser(storedUser);
        }

        // Validate session against backend only if online
        if (NetworkService.getStatus()) {
          try {
            const meData = await AuthService.getMe();
            if (meData?.user) {
              setUser(meData.user);
              await StorageService.setUser(meData.user);
              // Re-sync push notification token
              const ExpoNotificationService = (await import('../services/notification/ExpoNotification.service')).default;
              ExpoNotificationService.init().catch(() => {});
            }
          } catch (err: any) {
            const status = err.response?.status;
            if (status === 401) {
              // Authoritative expiration
              const studentId = storedUser?.id || (storedUser as any)?._id;
              await StorageService.clearAll(studentId ? studentId.toString() : undefined);
              setUser(null);
              setToken(null);
              setSessionError('Your session has expired. Please log in again.');
            }
            // If network failure / timeout, keep cached user session for offline browsing
          }
        }
      } else {
        setUser(null);
        setToken(null);
      }
    } catch (e) {
      console.error('Check auth failed', e);
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setUnauthorizedCallback(() => {
      setUser(null);
      setToken(null);
      setSessionError('Your session has expired. Please log in again.');
    });
    checkAuth();
  }, []);

  const login = async (userData: User, authToken?: string) => {
    setUser(userData);
    if (authToken) {
      setToken(authToken);
      await StorageService.setToken(authToken);
    }
    await StorageService.setUser(userData);
    setSessionError(null);
    // Initialize push notifications after login
    try {
      const ExpoNotificationService = (await import('../services/notification/ExpoNotification.service')).default;
      await ExpoNotificationService.init();
    } catch (e) {
      console.warn('Expo notification init failed', e);
    }
  };

  const logout = async () => {
    const studentId = user?.id || (user as any)?._id;
    try {
      // Unregister push token before logging out
      try {
        const ExpoNotificationService = (await import('../services/notification/ExpoNotification.service')).default;
        await ExpoNotificationService.unregister();
      } catch (e) {
        console.warn('Expo notification unregister failed', e);
      }
      if (NetworkService.getStatus()) {
        await AuthService.logout();
      }
    } catch (e) {
      console.error('Logout error', e);
    } finally {
      setUser(null);
      setToken(null);
      setSessionError(null);
      await StorageService.clearAll(studentId ? studentId.toString() : undefined);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        isAuthenticated: !!user && !!token,
        isLoading,
        sessionError,
        login,
        logout,
        checkAuth,
        clearSessionError,
        setSessionErrorMsg,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
