import authApi from './auth.api';

export interface AdminProject {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  thumbnail: string;
  images: string[];
  zipFile: string;
  price: number;
  discountPrice: number | null;
  status: 'Published' | 'Draft';
  featured: boolean;
  isFeatured: boolean; // alias from 'featured'
  category: { _id: string; name: string } | null;
  technologies?: string[];
  features?: string[];
  requirements?: string[];
  difficulty?: string;
  version?: string;
  releaseNotes?: string;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
}

export interface ProjectsResponse {
  success: boolean;
  projects: AdminProject[];
  total: number;
  pages: number;
}

export const AdminProjectsAPI = {
  getProjects: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    authApi.get<ProjectsResponse>('/admin/projects', { params }).then((res) => res.data),

  createProject: (data: any) =>
    authApi.post<{ success: boolean; project: AdminProject; message: string }>('/admin/projects', data).then((res) => res.data),

  updateProject: (id: string, data: any) =>
    authApi.put<{ success: boolean; project: AdminProject; message: string }>(`/admin/projects/${id}`, data).then((res) => res.data),

  deleteProject: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/projects/${id}`).then((res) => res.data),

  bulkAction: (action: 'publish' | 'draft' | 'delete' | 'archive' | 'feature' | 'duplicate', ids: string[]) =>
    authApi.post<{ success: boolean; message: string }>('/admin/projects/bulk', { action, ids }).then((res) => res.data),
};
