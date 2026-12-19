import authApi from './auth.api';

export interface AdminReview {
  _id: string;
  studentId: {
    _id: string;
    fullName: string;
    email: string;
    avatar?: string;
    college?: string;
  } | string;
  projectId: {
    _id: string;
    title: string;
    category?: { name: string } | string;
    thumbnail?: string;
    price?: number;
  } | string;
  rating: number;
  comment: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetReviewsResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  reviews: AdminReview[];
}

export interface GetReviewDetailResponse {
  success: boolean;
  data: AdminReview;
}

export const AdminReviewAPI = {
  getReviews: (params: { page?: number; limit?: number; search?: string; status?: string; rating?: number }) =>
    authApi.get<GetReviewsResponse>('/admin/reviews', { params }).then((res) => res.data),

  getReviewById: (id: string) =>
    authApi.get<GetReviewDetailResponse>(`/admin/reviews/${id}`).then((res) => res.data),

  approveReview: (id: string) =>
    authApi.patch<{ success: boolean; data: AdminReview }>(`/admin/reviews/${id}/approve`).then((res) => res.data),

  rejectReview: (id: string) =>
    authApi.patch<{ success: boolean; data: AdminReview }>(`/admin/reviews/${id}/reject`).then((res) => res.data),

  addAdminResponse: (id: string, response: string) =>
    authApi.patch<{ success: boolean; data: AdminReview }>(`/admin/reviews/${id}/response`, { response }).then((res) => res.data),

  deleteReview: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/reviews/${id}`).then((res) => res.data),
};
