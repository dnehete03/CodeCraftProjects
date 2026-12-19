import { Router } from 'express';
import { StudentReviewController } from '../../controllers/student/review.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// All review routes require authenticated Student — HTTP 401 for guests
router.use(protect);
router.use(authorize('Student'));

router.post('/', StudentReviewController.addReview as any);
router.put('/:id', StudentReviewController.updateReview as any);
router.delete('/:id', StudentReviewController.deleteReview as any);

export default router;
