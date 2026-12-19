import { Router } from 'express';
import { StudentDashboardController } from '../controllers/student/dashboard.controller';
import { StudentPortalController } from '../controllers/studentPortal.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

// All student routes require authentication and "Student" role
router.use(protect);
router.use(authorize('Student', 'Super Admin')); // Also allow Super Admin for testing/oversight

router.get('/dashboard', StudentDashboardController.getDashboard);
router.get('/orders', StudentPortalController.getOrders);
router.get('/downloads', StudentPortalController.getDownloads);
router.get('/notifications', StudentPortalController.getNotifications);
router.get('/wishlist', StudentPortalController.getWishlist);

export default router;
