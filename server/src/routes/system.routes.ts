import { Router } from 'express';
import { SystemController } from '../controllers/system.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

// Public health probes for load balancers & monitoring
router.get('/health', SystemController.getHealth);
router.get('/readiness', SystemController.getReadiness);
router.get('/liveness', SystemController.getLiveness);

// Admin-protected system monitoring endpoints
router.get('/system/status', protect, authorize('Admin', 'Super Admin'), SystemController.getSystemStatus);
router.get('/system/metrics', protect, authorize('Admin', 'Super Admin'), SystemController.getSystemMetrics);

export default router;
