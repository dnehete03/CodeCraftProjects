import { Router } from 'express';
import { AdminCategoryController } from '../../controllers/admin/category.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';
import { upload } from '../../utils/multer';

const router = Router();

// Protect all admin category routes
router.use(protectAdmin);

router.post('/', upload.single('image'), AdminCategoryController.createCategory);
router.get('/', AdminCategoryController.getCategories);
router.get('/:id', AdminCategoryController.getCategory);
router.put('/:id', upload.single('image'), AdminCategoryController.updateCategory);
router.delete('/:id', AdminCategoryController.deleteCategory);
router.patch('/:id/status', AdminCategoryController.toggleStatus);

export default router;
