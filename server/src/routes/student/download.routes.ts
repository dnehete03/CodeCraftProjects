import { Router } from 'express';
import { DownloadController } from '../../controllers/download.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// ── STUDENT PROTECTED DOWNLOAD ROUTES ──────────────────────────────────────────
// Requires authenticated Student
router.get('/student/downloads', protect, authorize('Student'), DownloadController.getStudentDownloads);
router.get('/student/download-history', protect, authorize('Student'), DownloadController.getStudentDownloadHistory);
router.get('/student/licenses', protect, authorize('Student'), DownloadController.getStudentLicenses);
router.post('/student/license/verify', protect, authorize('Student'), DownloadController.verifyLicenseKey);
router.get('/student/download/:projectId', protect, authorize('Student'), DownloadController.requestDownloadLink);

// Direct authenticated blob download
router.get('/student/download-direct/:projectId', protect, authorize('Student'), DownloadController.directDownload);

// Secure streaming endpoint (No middleware needed as verification is done via jwt token)
router.get('/student/download/stream/:token', DownloadController.executeSecureStream);

// ── ADMIN PROTECTED DOWNLOAD & LICENSE ROUTES ──────────────────────────────────
router.get('/admin/licenses', protect, authorize('Admin', 'Super Admin'), DownloadController.adminGetLicenses);
router.get('/admin/downloads/history', protect, authorize('Admin', 'Super Admin'), DownloadController.adminGetDownloads);
router.patch('/admin/licenses/:id/status', protect, authorize('Admin', 'Super Admin'), DownloadController.adminUpdateLicenseStatus);

export default router;
