import { Router } from 'express';
import { PurchaseController } from '../../controllers/student/purchase.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// All purchase routes require authenticated Student — HTTP 401 for guests
router.use(protect);
router.use(authorize('Student'));

router.get('/', PurchaseController.getPurchases);
router.get('/:id', PurchaseController.getPurchaseById);

export default router;
