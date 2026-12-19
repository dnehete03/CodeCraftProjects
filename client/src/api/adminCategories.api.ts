import authApi from './auth.api';

export interface AdminCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface CategoriesResponse {
  success: boolean;
  categories: AdminCategory[];
  total: number;
  page: number;
  limit: number;
}

export const AdminCategoriesAPI = {
  getCategories: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    authApi.get<CategoriesResponse>('/admin/categories', { params }).then(res => res.data),

  createCategory: (data: FormData) =>
    authApi
      .post<{ success: boolean; category: AdminCategory }>('/admin/categories', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(res => res.data),

  updateCategory: (id: string, data: FormData) =>
    authApi
      .put<{ success: boolean; category: AdminCategory }>(`/admin/categories/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(res => res.data),

  deleteCategory: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/categories/${id}`).then(res => res.data),

  toggleStatus: (id: string, status: 'active' | 'inactive') =>
    authApi
      .patch<{ success: boolean; category: AdminCategory }>(`/admin/categories/${id}/status`, { status })
      .then(res => res.data),

  bulkAction: (action: 'activate' | 'deactivate' | 'delete', ids: string[]) =>
    authApi.post<{ success: boolean; message: string }>('/admin/categories/bulk', { action, ids }).then(res => res.data),
};
