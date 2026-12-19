import authApi from './auth.api';

export interface AdminNotificationItem {
  _id: string;
  userId?: {
    _id: string;
    fullName: string;
    email: string;
  };
  title: string;
  message: string;
  type: 'Info' | 'Success' | 'Warning' | 'Error';
  priority: 'Low' | 'Medium' | 'High';
  isRead: boolean;
  icon?: string;
  actionUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export const AdminNotificationAPI = {
  getNotifications: () =>
    authApi.get<{ success: boolean; data: AdminNotificationItem[] }>('/admin/notifications').then((res) => res.data),

  markAsRead: (id: string) =>
    authApi.patch<{ success: boolean; data: AdminNotificationItem }>(`/admin/notifications/${id}/read`).then((res) => res.data),

  markAllAsRead: () =>
    authApi.patch<{ success: boolean; message: string }>('/admin/notifications/read-all').then((res) => res.data),

  clearAll: () =>
    authApi.delete<{ success: boolean; message: string }>('/admin/notifications/clear-all').then((res) => res.data),
};
