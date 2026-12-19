import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CartService } from '../services/cart/cart.service';
import type { CartResponse, CartItem } from '../types/cart.types';
import { useAuth } from './AuthContext';
import CacheService, { CACHE_TTL } from '../services/storage/cache.service';
import SyncService from '../services/sync/sync.service';
import NetworkService from '../services/network/network.service';

interface CartContextProps {
  cart: CartResponse | null;
  loading: boolean;
  error: string;
  isOfflineCart: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (projectId: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextProps | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const studentId = user?.id || (user as any)?._id;
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isOfflineCart, setIsOfflineCart] = useState<boolean>(false);

  const fetchCart = useCallback(async () => {
    if (!studentId) {
      setCart(null);
      return;
    }

    const isOnline = NetworkService.getStatus();
    const cached = await CacheService.get<CartResponse>('user_cart', {
      studentId: studentId.toString(),
      ignoreTtl: !isOnline,
    });

    if (!isOnline) {
      if (cached.data) {
        setCart(cached.data);
        setIsOfflineCart(true);
      }
      return;
    }

    setLoading(true);
    try {
      const data = await CartService.getCart();
      setCart(data);
      setIsOfflineCart(false);
      setError('');
      if (data) {
        await CacheService.set('user_cart', data, CACHE_TTL.WISHLIST, studentId.toString());
      }
    } catch (err: any) {
      if (cached.data) {
        setCart(cached.data);
        setIsOfflineCart(true);
      }
      setError(err.userMessage || err.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Sync on network recovery
  useEffect(() => {
    const unsub = NetworkService.subscribe((isOnline) => {
      if (isOnline && studentId) {
        fetchCart();
      }
    });
    return unsub;
  }, [studentId, fetchCart]);

  const refreshCart = async () => {
    await fetchCart();
  };

  const addToCart = async (projectId: string) => {
    if (!studentId) return;

    if (!NetworkService.getStatus()) {
      // Enqueue safe offline mutation
      await SyncService.enqueue('CART_ADD', { projectId, quantity: 1 });
      // Optimistic temporary item addition
      setCart((prev) => {
        const existingItems = prev?.items || [];
        const newItem: CartItem = {
          id: `temp_${Date.now()}`,
          projectId,
          title: 'Project Item (Offline Sync Pending)',
          price: 0,
          quantity: 1,
        };
        const updatedItems = [...existingItems, newItem];
        const subtotal = updatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        return {
          items: updatedItems,
          subtotal,
          gst: Math.round(subtotal * 0.18),
          total: subtotal + Math.round(subtotal * 0.18),
        };
      });
      setIsOfflineCart(true);
      return;
    }

    try {
      await CartService.addItem(projectId, 1);
      await fetchCart();
    } catch (err: any) {
      setError(err.userMessage || err.message || 'Failed to add item');
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!studentId) return;

    if (!NetworkService.getStatus()) {
      await SyncService.enqueue('CART_REMOVE', { itemId });
      setCart((prev) => {
        if (!prev) return null;
        const filtered = prev.items.filter((i) => i.id !== itemId && (i as any)._id !== itemId);
        const subtotal = filtered.reduce((sum, i) => sum + i.price * i.quantity, 0);
        return {
          items: filtered,
          subtotal,
          gst: Math.round(subtotal * 0.18),
          total: subtotal + Math.round(subtotal * 0.18),
        };
      });
      return;
    }

    try {
      await CartService.removeItem(itemId);
      await fetchCart();
    } catch (err: any) {
      setError(err.userMessage || err.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    if (!studentId) return;
    try {
      if (NetworkService.getStatus()) {
        await CartService.clearCart();
      }
      setCart(null);
      await CacheService.remove('user_cart', studentId.toString());
    } catch (err: any) {
      setError(err.userMessage || err.message || 'Failed to clear cart');
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        isOfflineCart,
        refreshCart,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
