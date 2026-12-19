// server/src/services/student/notification.service.ts
import { Types } from 'mongoose';
import { Notification } from '../../models/Notification.model';

export class NotificationService {
  /** Mark a notification as read */
  static async markAsRead(studentId: string, notificationId: string) {
    const sid = new Types.ObjectId(studentId);
    const nid = new Types.ObjectId(notificationId);
    
    const notification = await Notification.findOneAndUpdate(
      { _id: nid, student: sid },
      { read: true },
      { new: true }
    );
    
    if (!notification) {
      throw new Error('Notification not found or unauthorized');
    }
    return notification;
  }

  /** Delete a single notification */
  static async deleteNotification(studentId: string, notificationId: string) {
    const sid = new Types.ObjectId(studentId);
    const nid = new Types.ObjectId(notificationId);
    
    const result = await Notification.findOneAndDelete({ _id: nid, student: sid });
    if (!result) {
      throw new Error('Notification not found or unauthorized');
    }
    return true;
  }

  /** Clear all notifications for a student */
  static async clearAllNotifications(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const result = await Notification.deleteMany({ student: sid });
    return result.deletedCount;
  }
}
