import { Router } from 'express';
import { SupportController } from '../../controllers/student/support.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';
import multer from 'multer';

const upload = multer({ dest: 'tmp/' });
const router = Router();

// Protect all routes — Student only
router.use(protect);
router.use(authorize('Student'));

router.post('/ticket', upload.single('attachment'), SupportController.createTicket);
router.get('/my-tickets', SupportController.getMyTickets);

export default router;
