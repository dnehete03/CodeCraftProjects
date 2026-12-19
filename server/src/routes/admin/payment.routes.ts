import { Router } from 'express';
import { AdminPaymentController } from '../../controllers/admin/payment.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminPaymentController.getPayments);
router.post('/:id/refund', AdminPaymentController.triggerRefund);

export default router;
