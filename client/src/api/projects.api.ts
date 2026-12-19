import { api } from "../services/api";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  projectCount: number;
  gradient: string;
  iconName: string;
}

export type Difficulty =
  | "Beginner"
  | "Intermediate"
  | "Advanced";

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  technologies: string[];
  course: string;
  difficulty: Difficulty;
  features: string[];
  rating: number;
  reviewCount: number;
  price: number;
  discountPrice?: number | null;
  gallery?: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isNew: boolean;
  downloads: number;
  purchaseCount: number;
  views?: number;
  shortDescription?: string;



  developer: {
    name: string;
    avatar: string;
  };

  category: {
    _id: string;
    name: string;
    slug: string;
  };

  createdAt: string;
  updatedAt: string;
}

export interface ProjectsResponse {
  projects: Project[];
  total: number;
  pages: number;
  currentPage: number;
}

const mapProject = (project: any): Project => ({
  ...project,
});

export const ProjectsAPI = {
  getCategories: async (): Promise<Category[]> => {
    const res = await api.get("/categories");
    return res.data.data;
  },

  getCategoryCounts: async (): Promise<Array<Category & { count: number }>> => {
    const res = await api.get("/projects/category-counts");
    return res.data.data;
  },

  getProjects: async (
    params?: Record<string, any>
  ): Promise<ProjectsResponse> => {
    const res = await api.get("/projects", { params });

    return {
      ...res.data.data,
      projects: res.data.data.projects.map(mapProject),
    };
  },

  getFeaturedProjects: async (
    limit?: number
  ): Promise<Project[]> => {
    const res = await api.get("/projects/featured", {
      params: { limit },
    });

    return res.data.data.map(mapProject);
  },

  getTrendingProjects: async (
    limit?: number
  ): Promise<Project[]> => {
    const res = await api.get("/projects/trending", {
      params: { limit },
    });

    return res.data.data.map(mapProject);
  },

  getLatestProjects: async (
    limit?: number
  ): Promise<Project[]> => {
    const res = await api.get("/projects/latest", {
      params: { limit },
    });

    return res.data.data.map(mapProject);
  },

  getProjectBySlug: async (
    slug: string
  ): Promise<Project> => {
    const res = await api.get(`/projects/${slug}`);

    return mapProject(res.data.data);
  },

  getRelatedProjects: async (
    slug: string,
    limit?: number
  ): Promise<Project[]> => {
    const res = await api.get(`/projects/${slug}/related`, {
      params: { limit },
    });

    return res.data.data.map(mapProject);
  },

  getHomepageStats: async (): Promise<{
    publishedProjects: number;
    registeredStudents: number;
    completedPurchases: number;
    averageRating: number;
  }> => {
    const res = await api.get('/projects/homepage-stats');
    return res.data.data;
  },

  getHeroFeatured: async (): Promise<Project | null> => {
    const res = await api.get('/projects/hero-featured');
    return res.data.data ? mapProject(res.data.data) : null;
  },
};