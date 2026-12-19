// client/src/api/studentDashboard.api.ts
import authApi from './auth.api';

export interface StudentDashboardStats {
  studentInfo: {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    college?: string;
    course?: string;
    branch?: string;
    semester?: string;
    createdAt: string;
    profileCompletion: number;
    avatar?: string;
  };
  stats: {
    purchasedProjects: number;
    downloadedProjects: number;
    wishlistItems: number;
    pendingOrders: number;
    completedOrders: number;
    reviewsGiven: number;
    couponsUsed: number;
    totalAmountSpent: number;
  };
}

export interface RecentPurchase {
  orderId: string;
  projectId: string;
  projectName: string;
  thumbnail: string | null;
  category: string;
  price: number;
  purchaseDate: string;
}

export interface RecentDownload {
  id: string;
  projectId?: string;
  projectTitle: string;
  thumbnail?: string | null;
  version?: string;
  url?: string;
  downloadDate: string;
}

export interface RecommendedProject {
  _id: string;
  title: string;
  slug: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  category: { name: string };
  technologies: string[];
  difficulty: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export const StudentDashboardAPI = {
  getStats: () =>
    authApi.get<{ success: boolean; data: StudentDashboardStats }>('/student/dashboard').then((res) => res.data),

  getRecentPurchases: () =>
    authApi.get<{ success: boolean; data: RecentPurchase[] }>('/student/dashboard/recent-purchases').then((res) => res.data),

  getRecentDownloads: () =>
    authApi.get<{ success: boolean; data: RecentDownload[] }>('/student/dashboard/recent-downloads').then((res) => res.data),

  getRecommendedProjects: () =>
    authApi.get<{ success: boolean; data: RecommendedProject[] }>('/student/dashboard/recommended-projects').then((res) => res.data),

  getNotifications: () =>
    authApi.get<{ success: boolean; data: { notifications: DashboardNotification[]; unreadCount: number } }>('/student/dashboard/notifications').then((res) => res.data),

  markNotificationRead: (id: string) =>
    authApi.patch<{ success: boolean }>(`/student/notifications/${id}/read`).then((res) => res.data),

  deleteNotification: (id: string) =>
    authApi.delete<{ success: boolean }>(`/student/notifications/${id}`).then((res) => res.data),

  clearAllNotifications: () =>
    authApi.delete<{ success: boolean }>('/student/notifications').then((res) => res.data),
};
