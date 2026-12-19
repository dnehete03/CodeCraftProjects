import { Router } from 'express';
import { AdminCouponController } from '../../controllers/admin/coupon.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminCouponController.getCoupons);
router.post('/', AdminCouponController.createCoupon);
router.get('/:id', AdminCouponController.getCouponById);
router.put('/:id', AdminCouponController.updateCoupon);
router.patch('/:id/status', AdminCouponController.toggleStatus);
router.delete('/:id', AdminCouponController.deleteCoupon);

export default router;
