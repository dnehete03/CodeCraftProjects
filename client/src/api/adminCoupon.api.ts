import authApi from './auth.api';

export interface AdminCoupon {
  _id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minimumPurchaseAmount: number;
  maximumDiscount?: number;
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  status: 'active' | 'inactive';
  createdBy?: { _id: string; fullName: string; email: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface GetCouponsResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  coupons: AdminCoupon[];
}

export interface GetCouponDetailResponse {
  success: boolean;
  data: AdminCoupon;
}

export const AdminCouponAPI = {
  getCoupons: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    authApi.get<GetCouponsResponse>('/admin/coupons', { params }).then((res) => res.data),

  getCouponById: (id: string) =>
    authApi.get<GetCouponDetailResponse>(`/admin/coupons/${id}`).then((res) => res.data),

  createCoupon: (data: Partial<AdminCoupon>) =>
    authApi.post<{ success: boolean; data: AdminCoupon }>('/admin/coupons', data).then((res) => res.data),

  updateCoupon: (id: string, data: Partial<AdminCoupon>) =>
    authApi.put<{ success: boolean; data: AdminCoupon }>(`/admin/coupons/${id}`, data).then((res) => res.data),

  toggleStatus: (id: string, status?: string) =>
    authApi.patch<{ success: boolean; data: AdminCoupon }>(`/admin/coupons/${id}/status`, { status }).then((res) => res.data),

  deleteCoupon: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/coupons/${id}`).then((res) => res.data),
};
