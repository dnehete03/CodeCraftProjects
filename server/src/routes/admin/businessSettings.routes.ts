import { Router } from 'express';
import { BusinessSettingsController } from '../../controllers/businessSettings.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Read access allowed for Admin & Super Admin
router.get('/', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getSettings);
router.get('/currency', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getCurrencySettings);
router.get('/tax', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getTaxSettings);
router.get('/payment', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getPaymentSettings);
router.get('/security', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getSecuritySettings);
router.get('/email', protect, authorize('Admin', 'Super Admin'), BusinessSettingsController.getEmailSettings);

// Write access strictly enforced for Super Admin ONLY
router.patch('/', protect, authorize('Super Admin'), BusinessSettingsController.updateSettings);
router.patch('/currency', protect, authorize('Super Admin'), BusinessSettingsController.updateCurrencySettings);
router.patch('/tax', protect, authorize('Super Admin'), BusinessSettingsController.updateTaxSettings);
router.patch('/payment', protect, authorize('Super Admin'), BusinessSettingsController.updatePaymentSettings);
router.patch('/security', protect, authorize('Super Admin'), BusinessSettingsController.updateSecuritySettings);
router.patch('/email', protect, authorize('Super Admin'), BusinessSettingsController.updateEmailSettings);

export default router;
