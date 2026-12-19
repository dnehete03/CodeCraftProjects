import { Router } from 'express';
import { AdminInvoiceController } from '../../controllers/admin/invoice.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protectAdmin);

router.get('/', AdminInvoiceController.getInvoices);
router.post('/:id/email', AdminInvoiceController.sendInvoiceEmail);

export default router;
