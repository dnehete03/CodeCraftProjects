import authApi from './auth.api';

/**
 * Wishlist API calls to the /wishlist routes (wishlistRoutes mounted at /wishlist):
 *
 * GET    /wishlist              → getWishlist
 * POST   /wishlist/:projectId   → addProject
 * DELETE /wishlist/:projectId   → removeProject
 * DELETE /wishlist/clear        → clearWishlist
 */
export const WishlistAPI = {
  getWishlist: () =>
    authApi.get('/wishlist').then(res => res.data),

  addProject: (projectId: string) =>
    authApi.post(`/wishlist/${projectId}`).then(res => res.data),

  removeProject: (projectId: string) =>
    authApi.delete(`/wishlist/${projectId}`).then(res => res.data),

  clearWishlist: () =>
    authApi.delete('/wishlist/clear').then(res => res.data),

  moveToCart: (projectId: string) =>
    authApi.post('/wishlist/move-to-cart', { projectId }).then(res => res.data),
};
