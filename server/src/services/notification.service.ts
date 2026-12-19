import { Types } from 'mongoose';
import {
  Notification,
  INotification,
  NotificationType,
  NotificationPriority,
  NotificationCategory,
} from '../models/Notification.model';
import { SocketService } from './socket.service';
import { PushNotificationService } from './pushNotification.service';

export interface CreateNotificationParams {
  userId: string | Types.ObjectId;
  title: string;
  message: string;
  type?: NotificationType;
  priority?: NotificationPriority;
  category?: NotificationCategory;
  referenceId?: string;
  targetRoute?: string;
  icon?: string;
  actionUrl?: string;
}

export class NotificationService {
  /**
   * Create a notification, save to DB, push via Socket.IO, and send push notification to active mobile devices
   */
  static async createNotification(params: CreateNotificationParams): Promise<INotification> {
    const notification = await Notification.create({
      student: new Types.ObjectId(params.userId.toString()),
      title: params.title,
      message: params.message,
      type: params.type || 'Info',
      priority: params.priority || 'Medium',
      category: params.category || 'SYSTEM',
      referenceId: params.referenceId || '',
      targetRoute: params.targetRoute || '',
      icon: params.icon || 'bell',
      actionUrl: params.actionUrl || '',
      read: false,
      isRead: false,
    });

    // Real-time socket emission for web clients
    try {
      SocketService.sendNotificationToUser(params.userId.toString(), notification);
    } catch (e: any) {
      console.warn('[NotificationService] Socket emission error:', e.message);
    }

    // Push notification delivery to active mobile devices (asynchronous & resilient)
    PushNotificationService.sendToStudentDevices(params.userId, notification).catch((pushErr) => {
      console.error('[NotificationService] Push notification dispatch error:', pushErr.message);
    });

    return notification;
  }

  /**
   * Get student notifications with filters
   */
  static async getStudentNotifications(
    userId: Types.ObjectId,
    unreadOnly = false
  ): Promise<INotification[]> {
    const filter: any = { student: userId };
    if (unreadOnly) {
      filter.read = false;
    }
    return await Notification.find(filter).sort({ createdAt: -1 });
  }

  /**
   * Get unread notification count for a student
   */
  static async getUnreadCount(userId: Types.ObjectId): Promise<number> {
    return await Notification.countDocuments({ student: userId, read: false });
  }

  /**
   * Mark single notification as read
   */
  static async markAsRead(notificationId: string, userId: Types.ObjectId): Promise<INotification> {
    const notification = await Notification.findOne({ _id: notificationId, student: userId });
    if (!notification) throw new Error('Notification not found');

    notification.read = true;
    notification.isRead = true;
    await notification.save();

    return notification;
  }

  /**
   * Mark all student notifications as read
   */
  static async markAllAsRead(userId: Types.ObjectId): Promise<void> {
    await Notification.updateMany({ student: userId }, { read: true, isRead: true });
  }

  /**
   * Delete single notification
   */
  static async deleteNotification(notificationId: string, userId: Types.ObjectId): Promise<void> {
    await Notification.deleteOne({ _id: notificationId, student: userId });
  }

  /**
   * Delete all student notifications
   */
  static async deleteAllNotifications(userId: Types.ObjectId): Promise<void> {
    await Notification.deleteMany({ student: userId });
  }

  /**
   * Admin: Get all system notifications
   */
  static async getAllNotificationsAdmin(): Promise<INotification[]> {
    return await Notification.find()
      .populate('student', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(100);
  }

  /**
   * Admin: Mark single notification as read
   */
  static async markAsReadAdmin(notificationId: string): Promise<INotification> {
    const notification = await Notification.findById(notificationId);
    if (!notification) throw new Error('Notification not found');
    notification.read = true;
    notification.isRead = true;
    await notification.save();
    return notification;
  }

  /**
   * Admin: Mark all notifications as read
   */
  static async markAllAsReadAdmin(): Promise<void> {
    await Notification.updateMany({}, { read: true, isRead: true });
  }

  /**
   * Admin: Clear/delete all notifications
   */
  static async clearAllAdmin(): Promise<void> {
    await Notification.deleteMany({});
  }
}
