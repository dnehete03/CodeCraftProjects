import { Router } from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { WishlistController } from '../controllers/wishlist.controller';

const router = Router();

// All routes require authenticated student
router.use(protect);
router.use(authorize('Student'));

router.get('/', WishlistController.getWishlist);
router.post('/move-to-cart', WishlistController.moveToCart);
router.post('/:projectId', WishlistController.addProject);
router.delete('/clear', WishlistController.clear);
router.delete('/:projectId', WishlistController.removeProject);

export default router;
