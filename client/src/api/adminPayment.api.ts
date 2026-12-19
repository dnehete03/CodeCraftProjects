import authApi from './auth.api';

export interface PaymentRecord {
  _id: string;
  studentId: {
    _id: string;
    fullName: string;
    email: string;
  };
  orderId?: {
    _id: string;
    projects: Array<{
      projectId: string;
      title: string;
      price: number;
    }>;
  };
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  amount: number; // in paise
  currency: string;
  status: 'Pending' | 'Success' | 'Failed' | 'Refunded';
  paymentMethod?: string;
  receipt?: string;
  subtotal?: number;
  discount?: number;
  gstPercentage?: number;
  gstAmount?: number;
  grandTotal?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetPaymentsResponse {
  success: boolean;
  total?: number;
  page?: number;
  limit?: number;
  payments: PaymentRecord[];
}

export const AdminPaymentAPI = {
  getPayments: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    dateRange?: string;
    minAmount?: number;
    maxAmount?: number;
    exportFormat?: string;
  }) => authApi.get<GetPaymentsResponse>('/admin/payments', { params }).then((res) => res.data),

  triggerRefund: (id: string) =>
    authApi.post<{ success: boolean; message: string; data: PaymentRecord }>(`/admin/payments/${id}/refund`).then((res) => res.data),
};
