import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { WishlistAPI } from '../api/wishlist.api';
import { useAuth } from './AuthContext';

export interface WishlistProject {
  _id: string;
  title: string;
  price: number;
  discountPrice?: number;
  thumbnail?: string;
  slug?: string;
  category?: string | { name: string; _id: string; slug?: string };
}

export interface Wishlist {
  _id: string;
  projects: WishlistProject[];
}

interface WishlistContextType {
  wishlist: Wishlist | null;
  addToWishlist: (projectId: string) => Promise<void>;
  removeFromWishlist: (projectId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  loading: boolean;
  isInWishlist: (projectId: string) => boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { isAuthenticated, user } = useAuth();
  const isStudent = user?.role === 'Student';

  // ── Single source of truth: always fetch from MongoDB ──────────────────────
  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || !isStudent) {
      setWishlist(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await WishlistAPI.getWishlist();
      if (res.success && res.data) {
        setWishlist(res.data);
      } else {
        setWishlist(null);
      }
    } catch (error) {
      console.error('[WishlistContext] Failed to fetch wishlist:', error);
      setWishlist(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isStudent]);

  // Fetch on mount and on auth state changes (login/logout/refresh)
  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // ── isInWishlist — checks by _id with fallback ─────────────────────────────
  const isInWishlist = useCallback((projectId: string): boolean => {
    if (!wishlist?.projects?.length) return false;
    return wishlist.projects.some(
      (p) => p?._id === projectId || p?._id?.toString() === projectId
    );
  }, [wishlist]);

  // ── Mutations: always re-fetch from DB after every operation ───────────────
  const addToWishlist = async (projectId: string) => {
    try {
      await WishlistAPI.addProject(projectId);
      // Re-fetch so wishlist is always MongoDB-accurate (survives refresh)
      await fetchWishlist();
    } catch (error) {
      console.error('[WishlistContext] addToWishlist failed:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (projectId: string) => {
    try {
      await WishlistAPI.removeProject(projectId);
      await fetchWishlist();
    } catch (error) {
      console.error('[WishlistContext] removeFromWishlist failed:', error);
      throw error;
    }
  };

  const clearWishlist = async () => {
    try {
      await WishlistAPI.clearWishlist();
      await fetchWishlist();
    } catch (error) {
      console.error('[WishlistContext] clearWishlist failed:', error);
      throw error;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        loading,
        isInWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
