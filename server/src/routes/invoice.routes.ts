import { Router } from 'express';
import { protect, authorize } from '../middlewares/auth.middleware';
import { InvoiceController } from '../controllers/invoice.controller';

const router = Router();

// All routes require authentication
router.use(protect);

// Student/Admin downloadable endpoints
router.get('/download/:id', InvoiceController.downloadInvoicePDF);
router.get('/student/invoices', authorize('Student'), InvoiceController.getStudentInvoices);
router.get('/:id', InvoiceController.getInvoice);

// Generation endpoint (triggered after payment hook / success callback)
router.post('/generate', InvoiceController.generateInvoice);

// Admin exclusive search/filter list endpoint
router.get('/admin/list', authorize('Admin', 'Super Admin'), InvoiceController.getAdminInvoices);

export default router;
