import authApi from './auth.api';

export interface Student {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  college?: string;
  course?: string;
  branch?: string;
  semester?: string;
  avatar?: string;
  accountStatus: 'active' | 'inactive' | 'blocked';
  role: 'Student';
  createdAt: string;
  lastLogin?: string;
  blockedAt?: string;
  blockedReason?: string;
}

export interface StudentOrder {
  _id: string;
  projects: Array<{
    _id: string;
    title: string;
    category?: { name: string } | string;
    price: number;
  }>;
  totalAmount: number;
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  orderStatus: 'processing' | 'completed' | 'cancelled';
  createdAt: string;
  paymentMethod?: string;
}

export interface GetStudentsResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  students: Student[];
}

export interface GetStudentDetailResponse {
  success: boolean;
  data: {
    student: Student;
    orders: StudentOrder[];
    wishlistCount?: number;
    reviewCount?: number;
    totalPurchases?: number;
    totalAmountSpent?: number;
  };
}

export const AdminStudentAPI = {
  getStudents: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    authApi.get<GetStudentsResponse>('/admin/students', { params }).then((res) => res.data),

  getStudentById: (id: string) =>
    authApi.get<GetStudentDetailResponse>(`/admin/students/${id}`).then((res) => res.data),

  blockStudent: (id: string) =>
    authApi.patch<{ success: boolean; data: Student }>(`/admin/students/${id}/block`).then((res) => res.data),

  unblockStudent: (id: string) =>
    authApi.patch<{ success: boolean; data: Student }>(`/admin/students/${id}/unblock`).then((res) => res.data),

  deleteStudent: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/students/${id}`).then((res) => res.data),

};
