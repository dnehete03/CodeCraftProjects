import authApi from './auth.api';

export interface OverviewData {
  totalRevenue: number;
  todaysRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  growthRate: number;
  totalStudents: number;
  activeStudents: number;
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalOrders: number;
  completedOrders: number;
  refundOrders: number;
  conversionRate: number;
  averageOrderValue: number;
  customerLifetimeValue: number;
  refundAmount: number;
}

export interface RevenueChartItem {
  month: string;
  shortMonth: string;
  revenue: number;
}

export interface RevenueData {
  totalRevenue: number;
  yearlyRevenue?: number;
  monthlyRevenue: number;
  weeklyRevenue: number;
  dailyRevenue: number;
  yesterdayRevenue?: number;
  dailyGrowth?: number;
  chartData: RevenueChartItem[];
}

export interface MonthlySalesItem {
  month: string;
  year: number;
  ordersCount: number;
  revenue: number;
}

export interface BestProjectItem {
  _id: string;
  projectName: string;
  category: string;
  totalSales: number;
  revenueGenerated: number;
}

export interface CategorySalesItem {
  categoryName: string;
  numberOfSales: number;
  revenue: number;
}

export interface StudentGrowthItem {
  month: string;
  newStudents: number;
}

export interface StudentAnalyticsData {
  totalStudents: number;
  activeStudents: number;
  blockedStudents: number;
  inactiveStudents: number;
  newStudentsThisMonth: number;
  studentGrowth: StudentGrowthItem[];
}

export interface OrderStatusItem {
  status: string;
  count: number;
  percentage: number;
}

export interface OrderAnalyticsData {
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  refundedOrders: number;
  statusDistribution: OrderStatusItem[];
}

export interface DashboardData {
  overview: OverviewData;
  revenue: RevenueData;
  bestProjects: BestProjectItem[];
  categorySales: CategorySalesItem[];
  technologySales: any[];
  students: StudentAnalyticsData;
  orders: OrderAnalyticsData;
  refunds: any;
  forecast: any;
  prediction: any;
  retention: any;
  funnel: any;
  anomalies: any[];
  insights: any[];
  recommendations: any[];
  alerts: any[];
}

export const AdminAnalyticsAPI = {
  // 1. Dashboard (All in one orchestrated data)
  getDashboard: () =>
    authApi.get<{ success: boolean; data: DashboardData }>('/admin/analytics/dashboard').then((res) => res.data),

  // 2. Overview (Legacy)
  getOverview: () =>
    authApi.get<{ success: boolean; data: OverviewData }>('/admin/analytics/overview').then((res) => res.data),

  // 3. Revenue Analytics
  getRevenue: () =>
    authApi.get<{ success: boolean; data: RevenueData }>('/admin/analytics/revenue').then((res) => res.data),

  // 4. Monthly Sales (Legacy)
  getMonthlySales: () =>
    authApi.get<{ success: boolean; data: MonthlySalesItem[] }>('/admin/analytics/monthly-sales').then((res) => res.data),

  // 5. Best Selling Projects
  getBestProjects: () =>
    authApi.get<{ success: boolean; data: BestProjectItem[] }>('/admin/analytics/best-projects').then((res) => res.data),

  // 6. Category Wise Sales
  getCategorySales: () =>
    authApi.get<{ success: boolean; data: CategorySalesItem[] }>('/admin/analytics/category-sales').then((res) => res.data),

  // 7. Student Analytics
  getStudents: () =>
    authApi.get<{ success: boolean; data: StudentAnalyticsData }>('/admin/analytics/students').then((res) => res.data),

  // 8. Order Analytics
  getOrders: () =>
    authApi.get<{ success: boolean; data: OrderAnalyticsData }>('/admin/analytics/orders').then((res) => res.data),

  // 9. Project Analytics
  getProjectAnalytics: () =>
    authApi.get<{ success: boolean; data: any[] }>('/admin/analytics/projects').then((res) => res.data),

  // 10. Forecast
  getForecast: () =>
    authApi.get<{ success: boolean; data: any }>('/admin/analytics/forecast').then((res) => res.data),

  // 11. Insights
  getInsights: () =>
    authApi.get<{ success: boolean; data: any }>('/admin/analytics/insights').then((res) => res.data),

  // 12. Report
  getReport: (reportType: string, fromDate?: string, toDate?: string) =>
    authApi.get<{ success: boolean; data: any }>('/admin/analytics/report', {
      params: { reportType, fromDate, toDate }
    }).then((res) => res.data),

  // 13. Export
  exportData: async (reportType: string, format: string, fromDate?: string, toDate?: string) => {
    const response = await authApi.post('/admin/analytics/export', {
      reportType,
      format,
      fromDate,
      toDate
    }, {
      responseType: 'blob'
    });

    const extension = format === 'excel' ? 'xls' : format === 'pdf' ? 'pdf' : 'csv';
    const mimeType = format === 'excel' ? 'application/vnd.ms-excel' : format === 'pdf' ? 'application/pdf' : 'text/csv';

    const url = window.URL.createObjectURL(new Blob([response.data], { type: mimeType }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportType}_report_${Date.now()}.${extension}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // 14. Email Report
  emailReport: (reportType: string, email: string) =>
    authApi.post<{ success: boolean; message: string }>('/admin/analytics/email-report', {
      reportType,
      email
    }).then((res) => res.data),

  // Legacy Download Report (CSV stream)
  downloadReport: async (reportType: 'sales' | 'orders' | 'students', fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    params.append('format', 'csv');
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    const response = await authApi.get(`/admin/reports/${reportType}?${params.toString()}`, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportType}_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
