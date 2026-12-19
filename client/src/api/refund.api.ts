import authApi from './auth.api';

export interface Refund {
  _id: string;
  studentId: {
    _id: string;
    fullName: string;
    email: string;
  } | string;
  orderId: {
    _id: string;
    totalAmount: number;
    projects: { title: string; price: number }[];
  } | any;
  paymentId: string;
  refundId?: string;
  refundAmount: number;
  refundReason: string;
  refundStatus: 'Pending' | 'Processing' | 'Approved' | 'Rejected' | 'Completed';
  adminRemarks?: string;
  requestedAt: string;
  approvedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const RefundAPI = {
  requestRefund: (orderId: string, reason: string) =>
    authApi.post('/refund/request', { orderId, reason }).then((res) => res.data),

  getStudentRefunds: () =>
    authApi.get('/refund/student/refunds').then((res) => res.data),

  getAdminRefunds: (search = '', status = '') =>
    authApi
      .get(`/refund/admin/refunds?search=${search}&status=${status}`)
      .then((res) => res.data),

  approveRefund: (id: string, remarks: string) =>
    authApi.patch(`/refund/admin/refund/${id}/approve`, { remarks }).then((res) => res.data),

  rejectRefund: (id: string, remarks: string) =>
    authApi.patch(`/refund/admin/refund/${id}/reject`, { remarks }).then((res) => res.data),

  processRefund: (id: string) =>
    authApi.patch(`/refund/admin/refund/${id}/process`).then((res) => res.data),
};
