import apiClient from './client';

export interface StudentNotificationItem {
  _id: string;
  id?: string;
  title: string;
  message: string;
  type?: 'Success' | 'Error' | 'Warning' | 'Info';
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  category?: string;
  referenceId?: string;
  targetRoute?: string;
  icon?: string;
  read: boolean;
  isRead?: boolean;
  actionUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  projectAlerts: boolean;
  orderUpdates: boolean;
  offers: boolean;
  newsletter: boolean;
}

export interface DeviceInfoPayload {
  brand?: string;
  model?: string;
  osVersion?: string;
  appVersion?: string;
  deviceId?: string;
}

/**
 * Register mobile push token with CodeCraft backend
 */
export const registerDeviceToken = async (
  deviceToken: string,
  platform: string = 'android',
  deviceInfo?: DeviceInfoPayload
): Promise<boolean> => {
  try {
    const res = await apiClient.post('/notifications/device-token', {
      deviceToken,
      platform,
      deviceInfo,
    });
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Register device token error:', error.message);
    return false;
  }
};

/**
 * Unregister/deactivate device token on student logout
 */
export const unregisterDeviceToken = async (deviceToken: string): Promise<boolean> => {
  try {
    const res = await apiClient.delete('/notifications/device-token', {
      data: { deviceToken },
    });
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Unregister device token error:', error.message);
    return false;
  }
};

/**
 * Fetch all notifications for the authenticated student
 */
export const getNotifications = async (
  unreadOnly: boolean = false
): Promise<StudentNotificationItem[]> => {
  const res = await apiClient.get('/notifications', {
    params: { unreadOnly: unreadOnly ? 'true' : 'false' },
  });

  const rawData = res.data?.data;
  if (Array.isArray(rawData)) {
    return rawData;
  }
  if (rawData && Array.isArray(rawData.notifications)) {
    return rawData.notifications.map((n: any) => ({
      ...n,
      _id: n.id || n._id,
      read: n.read ?? n.isRead ?? false,
    }));
  }
  return [];
};

/**
 * Fetch authoritative unread notification count
 */
export const getUnreadCount = async (): Promise<number> => {
  try {
    const res = await apiClient.get('/notifications/unread-count');
    return res.data?.data?.unreadCount ?? 0;
  } catch (error: any) {
    console.warn('[notificationApi] Get unread count error:', error.message);
    return 0;
  }
};

/**
 * Mark a single notification as read
 */
export const markAsRead = async (notificationId: string): Promise<boolean> => {
  try {
    const res = await apiClient.patch(`/notifications/${notificationId}/read`);
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Mark as read error:', error.message);
    return false;
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (): Promise<boolean> => {
  try {
    const res = await apiClient.patch('/notifications/read-all');
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Mark all as read error:', error.message);
    return false;
  }
};

/**
 * Delete a single notification
 */
export const deleteNotification = async (notificationId: string): Promise<boolean> => {
  try {
    const res = await apiClient.delete(`/notifications/${notificationId}`);
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Delete notification error:', error.message);
    return false;
  }
};

/**
 * Clear all notifications
 */
export const clearAllNotifications = async (): Promise<boolean> => {
  try {
    const res = await apiClient.delete('/notifications/delete-all');
    return res.data?.success ?? true;
  } catch (error: any) {
    console.warn('[notificationApi] Clear all notifications error:', error.message);
    return false;
  }
};

/**
 * Fetch notification preferences
 */
export const getNotificationPreferences = async (): Promise<NotificationPreferences> => {
  const res = await apiClient.get('/notifications/preferences');
  return (
    res.data?.data || {
      emailNotifications: true,
      projectAlerts: true,
      orderUpdates: true,
      offers: true,
      newsletter: true,
    }
  );
};

/**
 * Update notification preferences
 */
export const updateNotificationPreferences = async (
  preferences: Partial<NotificationPreferences>
): Promise<NotificationPreferences> => {
  const res = await apiClient.put('/notifications/preferences', preferences);
  return res.data?.data;
};
