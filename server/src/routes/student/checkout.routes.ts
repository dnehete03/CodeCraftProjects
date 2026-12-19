import { Router } from 'express';
import { CheckoutController } from '../../controllers/student/checkout.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// All checkout routes require authenticated Student — HTTP 401 for guests
router.use(protect);
router.use(authorize('Student'));

router.post('/validate-coupon', CheckoutController.validateCoupon as any);
router.post('/', CheckoutController.checkout as any);

export default router;
