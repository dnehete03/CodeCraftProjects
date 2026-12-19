import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Project, Category } from '../../types/project.types';

const CACHE_VERSION = 'v1';
const CACHE_PREFIX = `@codecraft_cache_${CACHE_VERSION}:`;

export interface CacheEnvelope<T> {
  data: T;
  cachedAt: number;
  ttl: number;
  version: string;
  studentId?: string;
}

export interface CacheResult<T> {
  data: T | null;
  isStale: boolean;
  cachedAt: Date | null;
}

export const CACHE_TTL = {
  PROJECTS_FEED: 2 * 60 * 60 * 1000, // 2 hours
  PROJECT_DETAILS: 4 * 60 * 60 * 1000, // 4 hours
  CATEGORIES: 24 * 60 * 60 * 1000, // 24 hours
  PROFILE: 1 * 60 * 60 * 1000, // 1 hour
  WISHLIST: 15 * 60 * 1000, // 15 minutes
  PURCHASES: 30 * 60 * 1000, // 30 minutes
  ORDERS: 30 * 60 * 1000, // 30 minutes
  NOTIFICATIONS: 15 * 60 * 1000, // 15 minutes
};

export class CacheService {
  private static formatKey(key: string, studentId?: string): string {
    if (studentId) {
      return `${CACHE_PREFIX}user_${studentId}_${key}`;
    }
    return `${CACHE_PREFIX}global_${key}`;
  }

  /**
   * Store data in cache with TTL and timestamp
   */
  static async set<T>(
    key: string,
    data: T,
    ttl: number = CACHE_TTL.PROJECTS_FEED,
    studentId?: string
  ): Promise<void> {
    try {
      const storageKey = this.formatKey(key, studentId);
      const envelope: CacheEnvelope<T> = {
        data,
        cachedAt: Date.now(),
        ttl,
        version: CACHE_VERSION,
        studentId,
      };
      await AsyncStorage.setItem(storageKey, JSON.stringify(envelope));
    } catch (e: any) {
      console.warn(`[CacheService] Failed to set cache for ${key}:`, e.message);
    }
  }

  /**
   * Retrieve data from cache with freshness check
   */
  static async get<T>(
    key: string,
    options?: { ignoreTtl?: boolean; studentId?: string }
  ): Promise<CacheResult<T>> {
    try {
      const storageKey = this.formatKey(key, options?.studentId);
      const json = await AsyncStorage.getItem(storageKey);
      if (!json) {
        return { data: null, isStale: true, cachedAt: null };
      }

      const envelope: CacheEnvelope<T> = JSON.parse(json);

      // Verify schema version
      if (envelope.version !== CACHE_VERSION) {
        await AsyncStorage.removeItem(storageKey);
        return { data: null, isStale: true, cachedAt: null };
      }

      // Verify student isolation
      if (options?.studentId && envelope.studentId && envelope.studentId !== options.studentId) {
        return { data: null, isStale: true, cachedAt: null };
      }

      const now = Date.now();
      const age = now - envelope.cachedAt;
      const isExpired = age > envelope.ttl;

      if (isExpired && !options?.ignoreTtl) {
        // Return stale data for offline fallback
        return {
          data: envelope.data,
          isStale: true,
          cachedAt: new Date(envelope.cachedAt),
        };
      }

      return {
        data: envelope.data,
        isStale: isExpired,
        cachedAt: new Date(envelope.cachedAt),
      };
    } catch (e: any) {
      console.warn(`[CacheService] Failed to read cache for ${key}:`, e.message);
      return { data: null, isStale: true, cachedAt: null };
    }
  }

  /**
   * Remove specific cache entry
   */
  static async remove(key: string, studentId?: string): Promise<void> {
    try {
      const storageKey = this.formatKey(key, studentId);
      await AsyncStorage.removeItem(storageKey);
    } catch (e: any) {
      console.warn(`[CacheService] Failed to remove cache for ${key}:`, e.message);
    }
  }

  /**
   * Clear all cached private data belonging to a specific student (Logout / Account Switch)
   */
  static async clearStudentCache(studentId: string): Promise<void> {
    try {
      if (!studentId) return;
      const userPrefix = `${CACHE_PREFIX}user_${studentId}_`;
      const allKeys = await AsyncStorage.getAllKeys();
      const studentKeys = allKeys.filter((k) => k.startsWith(userPrefix));

      if (studentKeys.length > 0) {
        await AsyncStorage.multiRemove(studentKeys);
        console.log(`[CacheService] Cleared ${studentKeys.length} cached keys for student ${studentId}`);
      }
    } catch (e: any) {
      console.warn('[CacheService] Failed to clear student cache:', e.message);
    }
  }

  /**
   * Save a single project to details cache and offline project pool
   */
  static async saveProjectDetails(project: Project): Promise<void> {
    if (!project || !project.slug) return;
    await this.set(`project_details_${project.slug}`, project, CACHE_TTL.PROJECT_DETAILS);
    await this.addProjectsToPool([project]);
  }

  /**
   * Save multiple projects to offline searchable pool
   */
  static async addProjectsToPool(newProjects: Project[]): Promise<void> {
    try {
      if (!newProjects || newProjects.length === 0) return;
      const existingRes = await this.get<Project[]>('offline_projects_pool', { ignoreTtl: true });
      const existing = existingRes.data || [];

      // Merge by _id or slug, keeping most recent
      const projectMap = new Map<string, Project>();
      existing.forEach((p) => {
        const id = p._id || p.slug;
        if (id) projectMap.set(id, p);
      });
      newProjects.forEach((p) => {
        const id = p._id || p.slug;
        if (id) projectMap.set(id, p);
      });

      // Keep maximum 100 recent projects in offline pool to preserve memory
      const merged = Array.from(projectMap.values()).slice(0, 100);
      await this.set('offline_projects_pool', merged, CACHE_TTL.PROJECTS_FEED);
    } catch (e: any) {
      console.warn('[CacheService] Failed to update offline projects pool:', e.message);
    }
  }

  /**
   * Search and filter over cached projects offline
   */
  static async searchCachedProjects(params?: {
    query?: string;
    category?: string;
    tech?: string;
    difficulty?: string;
  }): Promise<Project[]> {
    try {
      const res = await this.get<Project[]>('offline_projects_pool', { ignoreTtl: true });
      let pool = res.data || [];

      if (params?.query && params.query.trim()) {
        const q = params.query.toLowerCase().trim();
        pool = pool.filter((p) => {
          const title = (p.title || '').toLowerCase();
          const desc = (p.shortDescription || p.description || '').toLowerCase();
          const cat = typeof p.category === 'object' ? (p.category?.name || '').toLowerCase() : (p.category || '').toLowerCase();
          const techMatches = Array.isArray(p.technologies) && p.technologies.some((t) => t.toLowerCase().includes(q));

          return title.includes(q) || desc.includes(q) || cat.includes(q) || techMatches;
        });
      }

      if (params?.category) {
        const catSlug = params.category.toLowerCase();
        pool = pool.filter((p) => {
          const cSlug = typeof p.category === 'object' ? (p.category?.slug || p.category?.name || '').toLowerCase() : (p.category || '').toLowerCase();
          return cSlug.includes(catSlug);
        });
      }

      if (params?.tech) {
        const t = params.tech.toLowerCase();
        pool = pool.filter((p) => Array.isArray(p.technologies) && p.technologies.some((tech) => tech.toLowerCase().includes(t)));
      }

      if (params?.difficulty) {
        pool = pool.filter((p) => (p.difficulty || '').toLowerCase() === params.difficulty?.toLowerCase());
      }

      return pool;
    } catch {
      return [];
    }
  }
}

export default CacheService;
