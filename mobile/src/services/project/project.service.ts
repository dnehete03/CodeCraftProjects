import apiClient from '../api/client';
import CacheService, { CACHE_TTL } from '../storage/cache.service';
import NetworkService from '../network/network.service';
import type {
  Project,
  Category,
  ProjectQueryParams,
  ProjectListResponse,
} from '../../types/project.types';

export const ProjectService = {
  /**
   * Get projects list with optional search, filtering, sorting, and pagination
   * (Supports offline caching and offline search fallback)
   */
  getProjects: async (params?: ProjectQueryParams): Promise<ProjectListResponse> => {
    const isOnline = NetworkService.getStatus();
    const cacheKey = `projects_list_${JSON.stringify(params || {})}`;

    if (!isOnline) {
      // Offline fallback: Search from cached offline pool
      const cached = await CacheService.searchCachedProjects({
        query: params?.q,
        category: params?.category,
        tech: params?.tech,
        difficulty: params?.difficulty,
      });

      return {
        projects: cached,
        total: cached.length,
        pages: 1,
        currentPage: 1,
      };
    }

    try {
      const res = await apiClient.get('/projects', { params });
      const data = res.data?.data;
      let projectList: Project[] = [];
      let total = 0;
      let pages = 1;
      let currentPage = 1;

      if (Array.isArray(data)) {
        projectList = data;
        total = data.length;
      } else {
        projectList = data?.projects || [];
        total = data?.total || 0;
        pages = data?.pages || 1;
        currentPage = data?.currentPage || 1;
      }

      // Add to offline cache pool
      await CacheService.addProjectsToPool(projectList);
      await CacheService.set(cacheKey, { projects: projectList, total, pages, currentPage }, CACHE_TTL.PROJECTS_FEED);

      return {
        projects: projectList,
        total,
        pages,
        currentPage,
      };
    } catch (err) {
      // Fallback to cache on error
      const cached = await CacheService.searchCachedProjects({
        query: params?.q,
        category: params?.category,
        tech: params?.tech,
        difficulty: params?.difficulty,
      });

      if (cached.length > 0) {
        return {
          projects: cached,
          total: cached.length,
          pages: 1,
          currentPage: 1,
        };
      }
      throw err;
    }
  },

  /**
   * Get featured projects (with smart caching)
   */
  getFeaturedProjects: async (limit = 5): Promise<Project[]> => {
    const cacheKey = `featured_projects_${limit}`;
    const cached = await CacheService.get<Project[]>(cacheKey, { ignoreTtl: !NetworkService.getStatus() });

    if (!NetworkService.getStatus() && cached.data) {
      return cached.data;
    }

    try {
      const res = await apiClient.get('/projects/featured', { params: { limit } });
      const projects = res.data?.data || [];
      await CacheService.set(cacheKey, projects, CACHE_TTL.PROJECTS_FEED);
      await CacheService.addProjectsToPool(projects);
      return projects;
    } catch (err) {
      if (cached.data) return cached.data;
      throw err;
    }
  },

  /**
   * Get trending projects (with smart caching)
   */
  getTrendingProjects: async (limit = 5): Promise<Project[]> => {
    const cacheKey = `trending_projects_${limit}`;
    const cached = await CacheService.get<Project[]>(cacheKey, { ignoreTtl: !NetworkService.getStatus() });

    if (!NetworkService.getStatus() && cached.data) {
      return cached.data;
    }

    try {
      const res = await apiClient.get('/projects/trending', { params: { limit } });
      const projects = res.data?.data || [];
      await CacheService.set(cacheKey, projects, CACHE_TTL.PROJECTS_FEED);
      await CacheService.addProjectsToPool(projects);
      return projects;
    } catch (err) {
      if (cached.data) return cached.data;
      throw err;
    }
  },

  /**
   * Get latest projects (with smart caching)
   */
  getLatestProjects: async (limit = 5): Promise<Project[]> => {
    const cacheKey = `latest_projects_${limit}`;
    const cached = await CacheService.get<Project[]>(cacheKey, { ignoreTtl: !NetworkService.getStatus() });

    if (!NetworkService.getStatus() && cached.data) {
      return cached.data;
    }

    try {
      const res = await apiClient.get('/projects/latest', { params: { limit } });
      const projects = res.data?.data || [];
      await CacheService.set(cacheKey, projects, CACHE_TTL.PROJECTS_FEED);
      await CacheService.addProjectsToPool(projects);
      return projects;
    } catch (err) {
      if (cached.data) return cached.data;
      throw err;
    }
  },

  /**
   * Get project details by slug (with smart caching & offline fallback)
   */
  getProjectBySlug: async (slug: string): Promise<Project> => {
    const cacheKey = `project_details_${slug}`;
    const cached = await CacheService.get<Project>(cacheKey, { ignoreTtl: !NetworkService.getStatus() });

    if (!NetworkService.getStatus() && cached.data) {
      return cached.data;
    }

    try {
      const res = await apiClient.get(`/projects/${slug}`);
      const project = res.data?.data;
      if (project) {
        await CacheService.saveProjectDetails(project);
      }
      return project;
    } catch (err) {
      if (cached.data) return cached.data;
      throw err;
    }
  },

  /**
   * Get categories list (with smart caching)
   */
  getCategories: async (): Promise<Category[]> => {
    const cacheKey = 'categories_list';
    const cached = await CacheService.get<Category[]>(cacheKey, { ignoreTtl: !NetworkService.getStatus() });

    if (!NetworkService.getStatus() && cached.data) {
      return cached.data;
    }

    try {
      const res = await apiClient.get('/categories');
      const categories = res.data?.data || [];
      await CacheService.set(cacheKey, categories, CACHE_TTL.CATEGORIES);
      return categories;
    } catch (err) {
      if (cached.data) return cached.data;
      throw err;
    }
  },

  /**
   * Search offline cached projects
   */
  searchCachedProjects: async (params?: {
    query?: string;
    category?: string;
    tech?: string;
    difficulty?: string;
  }): Promise<Project[]> => {
    return await CacheService.searchCachedProjects(params);
  },
};

export default ProjectService;
