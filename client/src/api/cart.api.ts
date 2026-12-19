import authApi from './auth.api';

/**
 * All cart operations use the /student portal routes
 * (studentPortalRoutes mounted at /student) so all responses
 * are always consistently populated — matching the getCart shape
 * used by CartContext.
 *
 * GET    /student/cart              → getCart
 * POST   /student/cart              → addToCart   { projectId }
 * DELETE /student/cart/:projectId   → removeFromCart
 * DELETE /student/cart/clear        → clearCart
 */
export const CartAPI = {
  getCart: () =>
    authApi.get('/student/cart').then(res => res.data),

  addItemToCart: (projectId: string, _quantity = 1) =>
    authApi.post('/student/cart', { projectId }).then(res => res.data),

  removeItemFromCart: (projectId: string) =>
    authApi.delete(`/student/cart/${projectId}`).then(res => res.data),

  clearCart: () =>
    authApi.delete('/student/cart/clear').then(res => res.data),
};
