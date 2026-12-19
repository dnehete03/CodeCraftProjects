import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  StudentNotificationItem,
  getNotifications as fetchNotificationsApi,
  getUnreadCount as fetchUnreadCountApi,
  markAsRead as markAsReadApi,
  markAllAsRead as markAllAsReadApi,
  deleteNotification as deleteNotificationApi,
  clearAllNotifications as clearAllNotificationsApi,
} from '../services/api/notificationApi';
import { useAuth } from './AuthContext';
import CacheService, { CACHE_TTL } from '../services/storage/cache.service';
import NetworkService from '../services/network/network.service';

interface NotificationContextType {
  notifications: StudentNotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isOffline: boolean;
  error: string | null;
  fetchNotifications: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<boolean>;
  markAllAsRead: () => Promise<boolean>;
  deleteNotification: (id: string) => Promise<boolean>;
  clearAllNotifications: () => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const studentId = user?.id || (user as any)?._id;
  const [notifications, setNotifications] = useState<StudentNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(!NetworkService.getStatus());
  const [error, setError] = useState<string | null>(null);

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated || !NetworkService.getStatus()) {
      return;
    }
    try {
      const count = await fetchUnreadCountApi();
      setUnreadCount(count);
    } catch {
      // Non-blocking
    }
  }, [isAuthenticated]);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !studentId) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const online = NetworkService.getStatus();
    setIsOffline(!online);

    // Read from cache first
    const cached = await CacheService.get<StudentNotificationItem[]>('notifications_history', {
      studentId: studentId.toString(),
      ignoreTtl: !online,
    });

    if (cached.data) {
      setNotifications(cached.data);
      const unread = cached.data.filter((n) => !n.read && !n.isRead).length;
      setUnreadCount(unread);
    }

    if (!online) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const items = await fetchNotificationsApi();
      setNotifications(items);
      const unread = items.filter((n) => !n.read && !n.isRead).length;
      setUnreadCount(unread);

      // Cache fresh data
      await CacheService.set(
        'notifications_history',
        items,
        CACHE_TTL.NOTIFICATIONS,
        studentId.toString()
      );
    } catch (err: any) {
      if (!cached.data) {
        setError(err.userMessage || 'Failed to load notifications. Pull down to retry.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, studentId]);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !studentId) return;

    if (!NetworkService.getStatus()) {
      setIsOffline(true);
      return;
    }

    try {
      setIsRefreshing(true);
      setError(null);
      const [items, count] = await Promise.all([
        fetchNotificationsApi(),
        fetchUnreadCountApi(),
      ]);
      setNotifications(items);
      setUnreadCount(count);
      await CacheService.set(
        'notifications_history',
        items,
        CACHE_TTL.NOTIFICATIONS,
        studentId.toString()
      );
    } catch (err: any) {
      setError(err.userMessage || 'Unable to refresh notifications.');
    } finally {
      setIsRefreshing(false);
    }
  }, [isAuthenticated, studentId]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, fetchNotifications]);

  // Sync on network recovery
  useEffect(() => {
    const unsub = NetworkService.subscribe((online) => {
      setIsOffline(!online);
      if (online && isAuthenticated && studentId) {
        fetchNotifications();
      }
    });
    return unsub;
  }, [isAuthenticated, studentId, fetchNotifications]);

  const handleMarkAsRead = async (id: string): Promise<boolean> => {
    // Optimistic update
    const updated = notifications.map((item) =>
      item._id === id || item.id === id ? { ...item, read: true, isRead: true } : item
    );
    setNotifications(updated);
    setUnreadCount((prev) => Math.max(0, prev - 1));

    if (studentId) {
      await CacheService.set(
        'notifications_history',
        updated,
        CACHE_TTL.NOTIFICATIONS,
        studentId.toString()
      );
    }

    if (NetworkService.getStatus()) {
      return await markAsReadApi(id);
    }
    return true;
  };

  const handleMarkAllAsRead = async (): Promise<boolean> => {
    // Optimistic update
    const updated = notifications.map((item) => ({ ...item, read: true, isRead: true }));
    setNotifications(updated);
    setUnreadCount(0);

    if (studentId) {
      await CacheService.set(
        'notifications_history',
        updated,
        CACHE_TTL.NOTIFICATIONS,
        studentId.toString()
      );
    }

    if (NetworkService.getStatus()) {
      return await markAllAsReadApi();
    }
    return true;
  };

  const handleDeleteNotification = async (id: string): Promise<boolean> => {
    const target = notifications.find((n) => n._id === id || n.id === id);
    const wasUnread = target ? !target.read && !target.isRead : false;

    const filtered = notifications.filter((n) => n._id !== id && n.id !== id);
    setNotifications(filtered);
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    if (studentId) {
      await CacheService.set(
        'notifications_history',
        filtered,
        CACHE_TTL.NOTIFICATIONS,
        studentId.toString()
      );
    }

    if (NetworkService.getStatus()) {
      return await deleteNotificationApi(id);
    }
    return true;
  };

  const handleClearAll = async (): Promise<boolean> => {
    setNotifications([]);
    setUnreadCount(0);

    if (studentId) {
      await CacheService.remove('notifications_history', studentId.toString());
    }

    if (NetworkService.getStatus()) {
      return await clearAllNotificationsApi();
    }
    return true;
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        isRefreshing,
        isOffline,
        error,
        fetchNotifications,
        refreshNotifications,
        refreshUnreadCount: fetchUnreadCount,
        markAsRead: handleMarkAsRead,
        markAllAsRead: handleMarkAllAsRead,
        deleteNotification: handleDeleteNotification,
        clearAllNotifications: handleClearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
