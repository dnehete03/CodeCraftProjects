import authApi from './auth.api';

export interface WebsiteBanner {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  _id: string;
  name: string;
  role?: string;
  companyOrCollege?: string;
  message: string;
  avatar?: string;
  rating: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  category: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInfo {
  _id: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  mapLink?: string;
  updatedAt: string;
}

export interface SocialLink {
  _id: string;
  platform: string;
  url: string;
  status: 'active' | 'inactive';
}

export interface WebsiteSetting {
  _id: string;
  websiteName: string;
  logo?: string;
  favicon?: string;
  primaryColor?: string;
  secondaryColor?: string;
  footerText?: string;
  maintenanceMode: boolean;
  updatedAt: string;
}

export interface FeaturedProject {
  _id: string;
  title: string;
  thumbnail?: string;
  price: number;
  featured: boolean;
  featuredOrder?: number;
  category?: { name: string } | string;
}

export const AdminWebsiteAPI = {
  // Banners
  getBanners: () =>
    authApi.get<{ success: boolean; data: WebsiteBanner[] }>('/admin/website/banners').then((res) => res.data),

  createBanner: (formData: FormData) =>
    authApi.post<{ success: boolean; data: WebsiteBanner }>('/admin/website/banners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  updateBanner: (id: string, formData: FormData) =>
    authApi.put<{ success: boolean; data: WebsiteBanner }>(`/admin/website/banners/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  deleteBanner: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/website/banners/${id}`).then((res) => res.data),

  toggleBannerStatus: (id: string, status: 'active' | 'inactive') =>
    authApi.patch<{ success: boolean; data: WebsiteBanner }>(`/admin/website/banners/${id}/status`, { status }).then((res) => res.data),

  // Featured Projects
  getFeaturedProjects: () =>
    authApi.get<{ success: boolean; data: FeaturedProject[] }>('/admin/website/featured-projects').then((res) => res.data),

  addFeaturedProject: (projectId: string) =>
    authApi.post<{ success: boolean; data: FeaturedProject }>(`/admin/website/featured-projects/${projectId}`).then((res) => res.data),

  removeFeaturedProject: (projectId: string) =>
    authApi.delete<{ success: boolean; data: FeaturedProject }>(`/admin/website/featured-projects/${projectId}`).then((res) => res.data),

  updateFeaturedOrder: (orderPairs: Array<{ projectId: string; order: number }>) =>
    authApi.patch<{ success: boolean; data: FeaturedProject[] }>('/admin/website/featured-projects/order', { orderPairs }).then((res) => res.data),

  // Testimonials
  getTestimonials: () =>
    authApi.get<{ success: boolean; data: Testimonial[] }>('/admin/website/testimonials').then((res) => res.data),

  createTestimonial: (formData: FormData) =>
    authApi.post<{ success: boolean; data: Testimonial }>('/admin/website/testimonials', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  updateTestimonial: (id: string, formData: FormData) =>
    authApi.put<{ success: boolean; data: Testimonial }>(`/admin/website/testimonials/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  deleteTestimonial: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/website/testimonials/${id}`).then((res) => res.data),

  toggleTestimonialStatus: (id: string, status: 'active' | 'inactive') =>
    authApi.patch<{ success: boolean; data: Testimonial }>(`/admin/website/testimonials/${id}/status`, { status }).then((res) => res.data),

  // FAQs
  getFaqs: () =>
    authApi.get<{ success: boolean; data: Faq[] }>('/admin/website/faqs').then((res) => res.data),

  createFaq: (data: Partial<Faq>) =>
    authApi.post<{ success: boolean; data: Faq }>('/admin/website/faqs', data).then((res) => res.data),

  updateFaq: (id: string, data: Partial<Faq>) =>
    authApi.put<{ success: boolean; data: Faq }>(`/admin/website/faqs/${id}`, data).then((res) => res.data),

  deleteFaq: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/website/faqs/${id}`).then((res) => res.data),

  toggleFaqStatus: (id: string, status: 'active' | 'inactive') =>
    authApi.patch<{ success: boolean; data: Faq }>(`/admin/website/faqs/${id}/status`, { status }).then((res) => res.data),

  // Contact Info
  getContact: () =>
    authApi.get<{ success: boolean; data: ContactInfo }>('/admin/website/contact').then((res) => res.data),

  updateContact: (data: Partial<ContactInfo>) =>
    authApi.put<{ success: boolean; data: ContactInfo }>('/admin/website/contact', data).then((res) => res.data),

  // Social Links
  getSocialLinks: () =>
    authApi.get<{ success: boolean; data: SocialLink[] }>('/admin/website/social-links').then((res) => res.data),

  createSocialLink: (data: Partial<SocialLink>) =>
    authApi.post<{ success: boolean; data: SocialLink }>('/admin/website/social-links', data).then((res) => res.data),

  updateSocialLink: (id: string, data: Partial<SocialLink>) =>
    authApi.put<{ success: boolean; data: SocialLink }>(`/admin/website/social-links/${id}`, data).then((res) => res.data),

  deleteSocialLink: (id: string) =>
    authApi.delete<{ success: boolean; message: string }>(`/admin/website/social-links/${id}`).then((res) => res.data),

  // Website Settings
  getSettings: () =>
    authApi.get<{ success: boolean; data: WebsiteSetting }>('/admin/website/settings').then((res) => res.data),

  updateSettings: (formData: FormData) =>
    authApi.put<{ success: boolean; data: WebsiteSetting }>('/admin/website/settings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),
};
