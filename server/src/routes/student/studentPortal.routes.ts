import { Router } from 'express';
import { StudentPortalController } from '../../controllers/studentPortal.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all student portal endpoints
router.use(protect);
router.use(authorize('Student', 'Super Admin', 'Admin'));

// Wishlist
router.get('/wishlist', StudentPortalController.getWishlist);
router.post('/wishlist', StudentPortalController.addToWishlist);
router.delete('/wishlist/:projectId', StudentPortalController.removeFromWishlist);
router.post('/wishlist/move-to-cart', StudentPortalController.moveToCart);

// Cart
router.get('/cart', StudentPortalController.getCart);
router.post('/cart', StudentPortalController.addToCart);
router.delete('/cart/clear', StudentPortalController.clearCart);
router.delete('/cart/:projectId', StudentPortalController.removeFromCart);

// Purchases
router.get('/purchased-projects', StudentPortalController.getPurchasedProjects);
router.get('/purchases', StudentPortalController.getPurchasedProjects);

// Downloads
router.get('/downloads', StudentPortalController.getDownloads);
router.post('/downloads/log', StudentPortalController.logDownload);

// Orders
router.get('/orders', StudentPortalController.getOrders);

// Notifications
router.get('/notifications', StudentPortalController.getNotifications);
router.patch('/notifications/read-all', StudentPortalController.markAllNotificationsRead);
router.patch('/notifications/:id/read', StudentPortalController.markNotificationRead);
router.delete('/notifications/delete-all', StudentPortalController.deleteAllNotifications);
router.delete('/notifications/:id', StudentPortalController.deleteNotification);

export default router;
