import { Router } from 'express';
import {
  getStats,
  getRecentProjects,
  getRecentOrders,
  getRecentStudents,
  adminGlobalSearch,
} from '../../controllers/admin/dashboard.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// All routes are protected – only Admin and Super Admin can access
router.use(protectAdmin);

router.get('/stats', getStats);
router.get('/search', adminGlobalSearch);
router.get('/recent-projects', getRecentProjects);
router.get('/recent-orders', getRecentOrders);
router.get('/recent-students', getRecentStudents);

export default router;
