import { Router } from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { RefundController } from '../controllers/refund.controller';

const router = Router();

// Protect all routes via protect middleware
router.use(protect);

// Student actions
router.post('/request', authorize('Student'), RefundController.requestRefund);
router.get('/student/refunds', authorize('Student'), RefundController.getStudentRefunds);

// Admin actions
router.get('/admin/refunds', authorize('Admin', 'Super Admin'), RefundController.getAdminRefunds);
router.patch('/admin/refund/:id/approve', authorize('Admin', 'Super Admin'), RefundController.approveRefund);
router.patch('/admin/refund/:id/reject', authorize('Admin', 'Super Admin'), RefundController.rejectRefund);
router.patch('/admin/refund/:id/process', authorize('Admin', 'Super Admin'), RefundController.processRefund);

export default router;
