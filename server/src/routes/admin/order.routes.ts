import { Router } from 'express';
import { AdminOrderController } from '../../controllers/admin/order.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminOrderController.getOrders);
router.get('/:id', AdminOrderController.getOrderById);
router.patch('/:id/status', AdminOrderController.updateOrderStatus);
router.patch('/:id/payment-status', AdminOrderController.updatePaymentStatus);
router.patch('/:id/download-access', AdminOrderController.updateDownloadAccess);
router.patch('/:id/refund', AdminOrderController.updateRefundStatus);
router.delete('/:id', AdminOrderController.deleteOrder);

export default router;
