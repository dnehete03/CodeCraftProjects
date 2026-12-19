import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { CartAPI } from '../api/cart.api';
import { useAuth } from './AuthContext';

export interface CartItem {
  project: {
    _id: string;
    title: string;
    price: number;
    discountPrice?: number;
    thumbnail?: string;
    slug?: string;
    category?: string | { name: string; _id: string };
  };
  quantity: number;
  price: number;
  discount: number;
}

export interface Cart {
  _id: string;
  items: CartItem[];
}

interface CartContextType {
  cart: Cart | null;
  /** Total number of UNIQUE projects in the cart (not sum of quantities) */
  cartCount: number;
  isInCart: (projectId: string) => boolean;
  addToCart: (projectId: string) => Promise<void>;
  removeFromCart: (projectId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  loading: boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { isAuthenticated, user } = useAuth();
  const isStudent = user?.role === 'Student';

  // ── Single source of truth: always fetch from MongoDB ──────────────────────
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isStudent) {
      setCart(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await CartAPI.getCart();
      if (res.success && res.data) {
        setCart(res.data);
      } else {
        setCart(null);
      }
    } catch (error) {
      console.error('[CartContext] Failed to fetch cart:', error);
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isStudent]);

  // Fetch on mount and on auth state changes
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // ── cartCount = number of unique items (NOT sum of quantities) ─────────────
  // This prevents a single item with quantity=6 showing badge as "6"
  const cartCount = cart?.items?.length ?? 0;

  // ── isInCart — checks by project._id with fallback to string comparison ────
  const isInCart = useCallback((projectId: string): boolean => {
    if (!cart?.items?.length) return false;
    return cart.items.some(
      (item) =>
        item.project?._id === projectId ||
        item.project?._id?.toString() === projectId
    );
  }, [cart]);

  // ── Mutations: always re-fetch from DB after every operation ───────────────
  const addToCart = async (projectId: string) => {
    try {
      await CartAPI.addItemToCart(projectId);
      // Re-fetch so cart state is always MongoDB-accurate
      await fetchCart();
    } catch (error) {
      console.error('[CartContext] addToCart failed:', error);
      throw error;
    }
  };

  const removeFromCart = async (projectId: string) => {
    try {
      await CartAPI.removeItemFromCart(projectId);
      await fetchCart();
    } catch (error) {
      console.error('[CartContext] removeFromCart failed:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await CartAPI.clearCart();
      await fetchCart();
    } catch (error) {
      console.error('[CartContext] clearCart failed:', error);
      throw error;
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, cartCount, isInCart, addToCart, removeFromCart, clearCart, loading, refreshCart: fetchCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
