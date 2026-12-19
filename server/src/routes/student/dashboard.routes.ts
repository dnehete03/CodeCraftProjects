import { Router } from 'express';
import { StudentDashboardController } from '../../controllers/student/dashboard.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);
router.use(authorize('Student', 'Super Admin', 'Admin'));

// Dashboard overview (Stats & Info) - Mounted at /api/v1/student/dashboard
router.get('/', StudentDashboardController.getDashboard);

// Specific dashboard sections
router.get('/recent-purchases', StudentDashboardController.getRecentPurchases);
router.get('/recent-downloads', StudentDashboardController.getRecentDownloads);
router.get('/recommended-projects', StudentDashboardController.getRecommendedProjects);
router.get('/notifications', StudentDashboardController.getNotifications);

export default router;
