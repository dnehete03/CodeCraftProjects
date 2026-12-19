import { Router } from 'express';
import { NotificationController } from '../../controllers/notification.controller';
import { protect, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// ── STUDENT NOTIFICATIONS & DEVICE TOKENS ──────────────────────────────────────
router.get('/notifications', protect, authorize('Student', 'Super Admin'), NotificationController.getStudentNotifications);
router.get('/student/notifications', protect, authorize('Student', 'Super Admin'), NotificationController.getStudentNotifications);

router.get('/notifications/unread-count', protect, authorize('Student', 'Super Admin'), NotificationController.getUnreadCount);
router.get('/student/notifications/unread-count', protect, authorize('Student', 'Super Admin'), NotificationController.getUnreadCount);

router.post('/notifications/device-token', protect, authorize('Student', 'Super Admin'), NotificationController.registerDeviceToken);
router.post('/student/notifications/device-token', protect, authorize('Student', 'Super Admin'), NotificationController.registerDeviceToken);

router.delete('/notifications/device-token', protect, authorize('Student', 'Super Admin'), NotificationController.unregisterDeviceToken);
router.delete('/student/notifications/device-token', protect, authorize('Student', 'Super Admin'), NotificationController.unregisterDeviceToken);

router.get('/notifications/preferences', protect, authorize('Student', 'Super Admin'), NotificationController.getPreferences);
router.get('/student/notifications/preferences', protect, authorize('Student', 'Super Admin'), NotificationController.getPreferences);

router.put('/notifications/preferences', protect, authorize('Student', 'Super Admin'), NotificationController.updatePreferences);
router.put('/student/notifications/preferences', protect, authorize('Student', 'Super Admin'), NotificationController.updatePreferences);

router.patch('/notifications/read-all', protect, authorize('Student', 'Super Admin'), NotificationController.markAllAsRead);
router.patch('/student/notifications/read-all', protect, authorize('Student', 'Super Admin'), NotificationController.markAllAsRead);

router.patch('/notifications/:id/read', protect, authorize('Student', 'Super Admin'), NotificationController.markAsRead);
router.patch('/student/notifications/:id/read', protect, authorize('Student', 'Super Admin'), NotificationController.markAsRead);

router.delete('/notifications/delete-all', protect, authorize('Student', 'Super Admin'), NotificationController.deleteAllNotifications);
router.delete('/student/notifications/delete-all', protect, authorize('Student', 'Super Admin'), NotificationController.deleteAllNotifications);

router.delete('/notifications/:id', protect, authorize('Student', 'Super Admin'), NotificationController.deleteNotification);
router.delete('/student/notifications/:id', protect, authorize('Student', 'Super Admin'), NotificationController.deleteNotification);

// ── ADMIN NOTIFICATIONS & AUDIT / ACTIVITY LOGS ──────────────────────────────
router.get('/admin/notifications', protect, authorize('Admin', 'Super Admin'), NotificationController.adminGetNotifications);
router.patch('/admin/notifications/read-all', protect, authorize('Admin', 'Super Admin'), NotificationController.adminMarkAllAsRead);
router.patch('/admin/notifications/:id/read', protect, authorize('Admin', 'Super Admin'), NotificationController.adminMarkAsRead);
router.delete('/admin/notifications/clear-all', protect, authorize('Admin', 'Super Admin'), NotificationController.adminClearAll);
router.get('/admin/activity-logs', protect, authorize('Admin', 'Super Admin'), NotificationController.adminGetActivityLogs);
router.get('/admin/audit-logs', protect, authorize('Admin', 'Super Admin'), NotificationController.adminGetAuditLogs);

export default router;
