import { Router } from 'express';
import { AdminReviewController } from '../../controllers/admin/review.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminReviewController.getReviews);
router.get('/:id', AdminReviewController.getReviewById);
router.patch('/:id/approve', AdminReviewController.approveReview);
router.patch('/:id/reject', AdminReviewController.rejectReview);
router.patch('/:id/response', AdminReviewController.addAdminResponse);
router.delete('/:id', AdminReviewController.deleteReview);

export default router;
