import authApi from './auth.api';

export interface OrderProjectItem {
  projectId: string | { _id: string; title: string; price: number };
  title: string;
  price: number;
  downloadUrl?: string;
}

export interface OrderStudentInfo {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  college?: string;
  avatar?: string;
  course?: string;
  branch?: string;
  semester?: string;
}

export interface AdminOrder {
  _id: string;
  studentId: OrderStudentInfo | string;
  projects: OrderProjectItem[];
  totalAmount: number;
  paymentStatus: 'Pending' | 'Completed' | 'Failed' | 'Refunded' | 'pending' | 'completed' | 'failed' | 'refunded';
  orderStatus: 'Processing' | 'Completed' | 'Cancelled' | 'processing' | 'completed' | 'cancelled';
  paymentMethod: string;
  transactionId?: string;
  refundStatus: 'Not Requested' | 'Requested' | 'Approved' | 'Rejected';
  downloadAccess: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetOrdersResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  orders: AdminOrder[];
}

export interface GetOrderDetailResponse {
  success: boolean;
  data: AdminOrder;
}

export const AdminOrderAPI = {
  getOrders: (params: {
    page?: number;
    limit?: number;
    search?: string;
    paymentStatus?: string;
    orderStatus?: string;
    dateRange?: string;
  }) => authApi.get<GetOrdersResponse>('/admin/orders', { params }).then((res) => res.data),

  getOrderById: (id: string) =>
    authApi.get<GetOrderDetailResponse>(`/admin/orders/${id}`).then((res) => res.data),

  updateOrderStatus: (id: string, status: string) =>
    authApi.patch<{ success: boolean; data: AdminOrder }>(`/admin/orders/${id}/status`, { status }).then((res) => res.data),

  updatePaymentStatus: (id: string, paymentStatus: string) =>
    authApi.patch<{ success: boolean; data: AdminOrder }>(`/admin/orders/${id}/payment-status`, { paymentStatus }).then((res) => res.data),

  updateDownloadAccess: (id: string, downloadAccess: boolean) =>
    authApi.patch<{ success: boolean; data: AdminOrder }>(`/admin/orders/${id}/download-access`, { downloadAccess }).then((res) => res.data),

  updateRefundStatus: (id: string, refundStatus: string) =>
    authApi.patch<{ success: boolean; data: AdminOrder }>(`/admin/orders/${id}/refund`, { refundStatus }).then((res) => res.data),

  deleteOrder: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/orders/${id}`).then((res) => res.data),
};
