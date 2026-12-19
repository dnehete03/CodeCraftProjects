import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config } from '../../config/env';

export const StorageService = {
  getToken: async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(Config.TOKEN_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to load auth token', e);
      return null;
    }
  },

  setToken: async (token: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(Config.TOKEN_STORAGE_KEY, token);
    } catch (e) {
      console.error('Failed to save auth token', e);
    }
  },

  removeToken: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(Config.TOKEN_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to remove auth token', e);
    }
  },

  getUser: async (): Promise<any | null> => {
    try {
      const json = await AsyncStorage.getItem(Config.USER_STORAGE_KEY);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      console.error('Failed to load user profile', e);
      return null;
    }
  },

  setUser: async (user: any): Promise<void> => {
    try {
      await AsyncStorage.setItem(Config.USER_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user profile', e);
    }
  },

  removeUser: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(Config.USER_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to remove user profile', e);
    }
  },

  clearAll: async (studentId?: string): Promise<void> => {
    try {
      await AsyncStorage.multiRemove([
        Config.TOKEN_STORAGE_KEY,
        Config.USER_STORAGE_KEY,
      ]);
      if (studentId) {
        const CacheService = (await import('./cache.service')).default;
        await CacheService.clearStudentCache(studentId);
      }
      const SyncService = (await import('../sync/sync.service')).default;
      await SyncService.clearQueue();
    } catch (e) {
      console.error('Failed to clear storage', e);
    }
  },
};

export default StorageService;
