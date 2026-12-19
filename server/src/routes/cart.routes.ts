import { Router } from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { CartController } from '../controllers/cart.controller';

const router = Router();

// All routes require authenticated student
router.use(protect);
router.use(authorize('Student'));

router.get('/', CartController.getCart);
router.post('/item', CartController.addItem);
router.delete('/item/:itemId', CartController.removeItem);
router.delete('/clear', CartController.clearCart);

export default router;
