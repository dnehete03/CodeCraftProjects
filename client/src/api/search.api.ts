import { api } from '../services/api';
import type { Project } from './projects.api';


export interface SearchSuggestionsResult {
  suggestions: string[];
  categories: Array<{ _id: string; name: string; slug: string }>;
  technologies: string[];
  projects: Array<{
    _id: string;
    title: string;
    slug: string;
    thumbnail: string;
    price: number;
    technologies: string[];
    category: { name: string; slug: string };
  }>;
}

export interface SearchProjectsResult {
  projects: Project[];
  total: number;
  pages: number;
  currentPage: number;
  keyword?: string;
}

export const SearchAPI = {
  searchProjects: async (params?: Record<string, any>): Promise<SearchProjectsResult> => {
    const res = await api.get('/search', { params });
    return res.data.data;
  },

  getSuggestions: async (keyword: string): Promise<SearchSuggestionsResult> => {
    const res = await api.get('/search/suggestions', { params: { keyword } });
    return res.data.data;
  },

  getTrendingSearches: async (): Promise<string[]> => {
    const res = await api.get('/search/trending');
    return res.data.data;
  },

  getRecentSearches: async (): Promise<Array<{ keyword: string; createdAt: string }>> => {
    const res = await api.get('/search/recent');
    return res.data.data;
  },

  saveRecentSearch: async (keyword: string): Promise<void> => {
    await api.post('/search/recent', { keyword });
  },

  clearRecentSearches: async (keyword?: string): Promise<void> => {
    await api.delete('/search/recent', { params: { keyword } });
  },

  recordProjectView: async (projectId: string): Promise<void> => {
    await api.post(`/projects/view/${projectId}`);
  },

  getRecommendedProjects: async (limit?: number): Promise<Project[]> => {
    const res = await api.get('/projects/recommended', { params: { limit } });
    return res.data.data;
  },

  getSimilarProjects: async (projectId: string, limit?: number): Promise<Project[]> => {
    const res = await api.get(`/projects/similar/${projectId}`, { params: { limit } });
    return res.data.data;
  },

  getRelatedProjects: async (projectId: string, limit?: number): Promise<Project[]> => {
    const res = await api.get(`/projects/related/${projectId}`, { params: { limit } });
    return res.data.data;
  },

  getStudentsAlsoBought: async (projectId: string, limit?: number): Promise<Project[]> => {
    const res = await api.get(`/projects/also-bought/${projectId}`, { params: { limit } });
    return res.data.data;
  },

  getBecauseYouPurchased: async (): Promise<{ purchasedProject: any; projects: Project[] } | null> => {
    const res = await api.get('/projects/because-purchased');
    return res.data.data;
  },

  getTrendingProjects: async (limit?: number): Promise<Project[]> => {
    const res = await api.get('/projects/trending', { params: { limit } });
    return res.data.data;
  },

  getPopularProjects: async (limit?: number): Promise<Project[]> => {
    const res = await api.get('/projects/popular', { params: { limit } });
    return res.data.data;
  },

  getRecentlyViewedProjects: async (limit?: number): Promise<Project[]> => {
    const res = await api.get('/projects/recently-viewed', { params: { limit } });
    return res.data.data;
  },
};
