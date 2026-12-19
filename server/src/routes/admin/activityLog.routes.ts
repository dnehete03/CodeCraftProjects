import { Router } from 'express';
import { AdminActivityLogController } from '../../controllers/admin/activityLog.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all routes — Admin & Super Admin only
router.use(protect);
router.use(authorize('Admin', 'Super Admin'));

router.get('/', AdminActivityLogController.getLogs);
router.delete('/clear', AdminActivityLogController.clearLogs);

export default router;
