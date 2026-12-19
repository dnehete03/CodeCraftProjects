import authApi from './auth.api';

export interface DashboardStats {
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  totalOrders: number;
  todayOrders: number;
  successfulPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalStudents: number;
  activeStudents: number;
  totalProjects?: number;
  publishedProjects: number;
  draftProjects: number;
  couponsUsed: number;
  averageOrderValue: number | string;
  conversionRate: string;
}

export interface MonthlySales {
  name: string;
  sales: number;
  revenue: number;
}

export interface AdminSearchResult {
  projects: any[];
  students: any[];
  orders: any[];
  payments: any[];
}

export interface DashboardStatsResponse {
  success: boolean;
  stats: DashboardStats;
  recentActivity: {
    recentPayments: any[];
    recentOrders: any[];
    recentStudents: any[];
    recentDownloads: any[];
    recentRefunds: any[];
  };
  monthlySalesGraph: MonthlySales[];
}

export const AdminDashboardAPI = {
  getStats: () =>
    authApi.get<DashboardStatsResponse>('/admin/dashboard/stats').then((res) => res.data),

  searchAdmin: (q: string) =>
    authApi.get<{ success: boolean; data: AdminSearchResult }>('/admin/dashboard/search', { params: { q } }).then((res) => res.data),

  getRecentProjects: () =>
    authApi.get<{ success: boolean; projects: any[] }>('/admin/dashboard/recent-projects').then((res) => res.data),

  getRecentOrders: () =>
    authApi.get<{ success: boolean; orders: any[] }>('/admin/dashboard/recent-orders').then((res) => res.data),

  getRecentStudents: () =>
    authApi.get<{ success: boolean; students: any[] }>('/admin/dashboard/recent-students').then((res) => res.data),
};
