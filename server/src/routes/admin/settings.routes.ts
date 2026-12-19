import { Router } from 'express';
import { AdminSettingsController } from '../../controllers/admin/settings.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all routes — Admin & Super Admin only
router.use(protect);
router.use(authorize('Admin', 'Super Admin'));

router.get('/', AdminSettingsController.getSettings);
router.put('/', AdminSettingsController.updateSettings);
router.post('/test-smtp', AdminSettingsController.testSmtp);
router.post('/test-cloudinary', AdminSettingsController.testCloudinary);

export default router;
