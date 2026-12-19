import apiClient from '../../services/api/client';
import type { CartResponse, CartItem } from '../../types/cart.types';

export const CartService = {
  /** Fetch the current cart for the authenticated student */
  async getCart(): Promise<CartResponse> {
    const response = await apiClient.get<CartResponse>('/api/v1/cart');
    return response.data;
  },

  /** Add a project to the cart (quantity is always 1 for digital projects) */
  async addItem(projectId: string, quantity: number = 1): Promise<void> {
    await apiClient.post('/api/v1/cart/item', { projectId, quantity });
  },

  /** Remove a cart item by its cart item ID */
  async removeItem(itemId: string): Promise<void> {
    await apiClient.delete(`/api/v1/cart/item/${itemId}`);
  },

  /** Clear the entire cart */
  async clearCart(): Promise<void> {
    await apiClient.delete('/api/v1/cart/clear');
  },
};
