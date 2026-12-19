import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

// All payment routes require authenticated Student
router.use(protect);
router.use(authorize('Student'));

// POST /api/v1/payment/create-order — Create Razorpay order from cart
router.post('/create-order', PaymentController.createOrder);

// POST /api/v1/payment/verify — Verify signature + create Order + Purchase records
router.post('/verify', PaymentController.verifyPayment);

// POST /api/v1/payment/failed — Record a failed payment event from Razorpay modal
router.post('/failed', PaymentController.handlePaymentFailed);

export default router;
