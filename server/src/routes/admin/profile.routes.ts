import { Router } from 'express';
import { AdminProfileController } from '../../controllers/admin/profile.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all routes — Admin & Super Admin only
router.use(protect);
router.use(authorize('Admin', 'Super Admin'));

router.get('/', AdminProfileController.getProfile);
router.put('/', AdminProfileController.updateProfile);
router.post('/avatar', AdminProfileController.uploadAvatar);
router.put('/change-password', AdminProfileController.changePassword);

export default router;
