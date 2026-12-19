// server/src/controllers/student/notification.controller.ts
import { Request, Response } from 'express';
import { NotificationService } from '../../services/student/notification.service';
import { StudentDashboardService } from '../../services/student/dashboard.service';

export class NotificationController {
  // GET /api/v1/student/notifications
  // Re-use the existing dashboard service logic for fetching notifications, but via this dedicated route.
  static async getNotifications(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getNotifications(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // PATCH /api/v1/student/notifications/:id/read
  static async markAsRead(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const notificationId = req.params.id as string;
      await NotificationService.markAsRead(studentId, notificationId);
      return res.json({ success: true, message: 'Notification marked as read' });
    } catch (error: any) {
      const status = error.message.includes('not found') ? 404 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/v1/student/notifications/:id
  static async deleteNotification(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const notificationId = req.params.id as string;
      await NotificationService.deleteNotification(studentId, notificationId);
      return res.json({ success: true, message: 'Notification deleted' });
    } catch (error: any) {
      const status = error.message.includes('not found') ? 404 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/v1/student/notifications
  static async clearAllNotifications(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const count = await NotificationService.clearAllNotifications(studentId);
      return res.json({ success: true, message: `Cleared ${count} notifications` });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
