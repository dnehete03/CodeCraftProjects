import { Router } from 'express';
import { adminLogin, adminLogout, getAdminProfile } from '../controllers/admin.controller';
import { protectAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Public Admin Route
router.post('/login', adminLogin);

// Protected Admin Routes
router.use(protectAdmin);
router.post('/logout', adminLogout);
router.get('/me', getAdminProfile);

export default router;
