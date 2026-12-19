import { Router } from 'express';
import { NewsletterController } from '../controllers/newsletter.controller';
import { protect, authorize } from '../middlewares/auth.middleware';

const router = Router();

// Public subscription endpoint
router.post('/subscribe', NewsletterController.subscribe);

// Admin-protected subscribers list
router.get('/subscribers', protect, authorize('Admin', 'Super Admin'), NewsletterController.getSubscribers);

export default router;
