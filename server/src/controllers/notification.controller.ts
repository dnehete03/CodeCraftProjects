import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { NotificationService } from '../services/notification.service';
import { ActivityService } from '../services/activity.service';
import { AuditService } from '../services/audit.service';
import { DeviceToken } from '../models/DeviceToken.model';
import { User } from '../models/user.model';

export class NotificationController {
  /**
   * POST /api/v1/student/notifications/device-token or /api/v1/notifications/device-token
   * Register or update mobile device push token (idempotent, supports multiple devices per student)
   */
  static async registerDeviceToken(req: Request, res: Response) {
    try {
      const studentId = ((req as any).user?._id || (req as any).user?.id) as Types.ObjectId;
      const { deviceToken, platform, deviceInfo } = req.body;

      if (!deviceToken || typeof deviceToken !== 'string' || !deviceToken.trim()) {
        return res.status(400).json({ success: false, message: 'deviceToken is required' });
      }

      const cleanToken = deviceToken.trim();
      const validPlatform = ['android', 'ios', 'web'].includes(platform) ? platform : 'android';

      // Idempotently upsert device token associated with this authenticated student
      const doc = await DeviceToken.findOneAndUpdate(
        { deviceToken: cleanToken },
        {
          student: new Types.ObjectId(studentId.toString()),
          deviceToken: cleanToken,
          platform: validPlatform,
          deviceInfo: deviceInfo || {},
          isActive: true,
          lastUsedAt: new Date(),
        },
        { upsert: true, new: true }
      );

      return res.status(200).json({
        success: true,
        message: 'Device token registered successfully',
        data: {
          id: doc._id,
          platform: doc.platform,
          isActive: doc.isActive,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * DELETE /api/v1/student/notifications/device-token or /api/v1/notifications/device-token
   * Deactivate device push token on student logout (preserves other devices of the student)
   */
  static async unregisterDeviceToken(req: Request, res: Response) {
    try {
      const studentId = ((req as any).user?._id || (req as any).user?.id) as Types.ObjectId;
      const { deviceToken } = req.body;

      if (!deviceToken || typeof deviceToken !== 'string') {
        return res.status(400).json({ success: false, message: 'deviceToken is required' });
      }

      const cleanToken = deviceToken.trim();
      const sid = new Types.ObjectId(studentId.toString());

      // Mark this token as inactive specifically for this student
      await DeviceToken.updateOne(
        { deviceToken: cleanToken, student: sid },
        { isActive: false, updatedAt: new Date() }
      );

      return res.status(200).json({
        success: true,
        message: 'Device token unregistered successfully',
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/notifications/unread-count or /api/v1/notifications/unread-count
   */
  static async getUnreadCount(req: Request, res: Response) {
    try {
      const studentId = ((req as any).user?._id || (req as any).user?.id) as Types.ObjectId;
      const count = await NotificationService.getUnreadCount(new Types.ObjectId(studentId.toString()));
      return res.status(200).json({ success: true, data: { unreadCount: count } });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/notifications/preferences
   */
  static async getPreferences(req: Request, res: Response) {
    try {
      const studentId = ((req as any).user?._id || (req as any).user?.id) as Types.ObjectId;
      const user = await User.findById(studentId).select('notificationSettings');
      return res.status(200).json({
        success: true,
        data: {
          emailNotifications: user?.notificationSettings?.emailNotifications ?? true,
          projectAlerts: user?.notificationSettings?.projectAlerts ?? true,
          orderUpdates: user?.notificationSettings?.orderUpdates ?? true,
          offers: user?.notificationSettings?.offers ?? true,
          newsletter: user?.notificationSettings?.newsletter ?? true,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * PUT /api/v1/student/notifications/preferences
   */
  static async updatePreferences(req: Request, res: Response) {
    try {
      const studentId = ((req as any).user?._id || (req as any).user?.id) as Types.ObjectId;
      const { emailNotifications, projectAlerts, orderUpdates, offers, newsletter } = req.body;

      const user = await User.findById(studentId);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (!user.notificationSettings) {
        user.notificationSettings = {
          emailNotifications: true,
          projectAlerts: true,
          orderUpdates: true,
          offers: true,
          newsletter: true,
        };
      }

      if (emailNotifications !== undefined) user.notificationSettings.emailNotifications = !!emailNotifications;
      if (projectAlerts !== undefined) user.notificationSettings.projectAlerts = !!projectAlerts;
      if (orderUpdates !== undefined) user.notificationSettings.orderUpdates = !!orderUpdates;
      if (offers !== undefined) user.notificationSettings.offers = !!offers;
      if (newsletter !== undefined) user.notificationSettings.newsletter = !!newsletter;

      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Notification preferences updated successfully',
        data: user.notificationSettings,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/student/notifications
   */
  static async getStudentNotifications(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const { unreadOnly } = req.query;
      const notifications = await NotificationService.getStudentNotifications(
        studentId,
        unreadOnly === 'true'
      );
      res.status(200).json({ success: true, data: notifications });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/student/notifications/:id/read
   */
  static async markAsRead(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const { id } = req.params;
      const notification = await NotificationService.markAsRead(id as string, studentId);
      res.status(200).json({ success: true, data: notification });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/student/notifications/read-all
   */
  static async markAllAsRead(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      await NotificationService.markAllAsRead(studentId);
      res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * DELETE /api/v1/student/notifications/:id
   */
  static async deleteNotification(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const { id } = req.params;
      await NotificationService.deleteNotification(id as string, studentId);
      res.status(200).json({ success: true, message: 'Notification deleted' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * DELETE /api/v1/student/notifications
   */
  static async deleteAllNotifications(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      await NotificationService.deleteAllNotifications(studentId);
      res.status(200).json({ success: true, message: 'All notifications deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/admin/notifications
   */
  static async adminGetNotifications(req: Request, res: Response) {
    try {
      const notifications = await NotificationService.getAllNotificationsAdmin();
      res.status(200).json({ success: true, data: notifications });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // PATCH /api/v1/admin/notifications/:id/read
  static async adminMarkAsRead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const notification = await NotificationService.markAsReadAdmin(id as string);
      res.status(200).json({ success: true, data: notification });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // PATCH /api/v1/admin/notifications/read-all
  static async adminMarkAllAsRead(req: Request, res: Response) {
    try {
      await NotificationService.markAllAsReadAdmin();
      res.status(200).json({ success: true, message: 'All admin notifications marked as read' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/v1/admin/notifications/clear-all
  static async adminClearAll(req: Request, res: Response) {
    try {
      await NotificationService.clearAllAdmin();
      res.status(200).json({ success: true, message: 'All admin notifications cleared' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/admin/activity-logs
   */
  static async adminGetActivityLogs(req: Request, res: Response) {
    try {
      const { search } = req.query;
      const searchStr = typeof search === 'string' ? search : '';
      const logs = await ActivityService.getAllActivityLogsAdmin(searchStr);
      res.status(200).json({ success: true, data: logs });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/admin/audit-logs
   */
  static async adminGetAuditLogs(req: Request, res: Response) {
    try {
      const { module } = req.query;
      const moduleStr = typeof module === 'string' ? module : '';
      const logs = await AuditService.getAllAuditLogsAdmin(moduleStr);
      res.status(200).json({ success: true, data: logs });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
