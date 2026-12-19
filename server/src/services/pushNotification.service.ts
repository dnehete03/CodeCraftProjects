import { Types } from 'mongoose';
import { DeviceToken } from '../models/DeviceToken.model';
import { User } from '../models/user.model';
import { INotification, NotificationCategory } from '../models/Notification.model';

export interface PushPayload {
  to: string | string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: string | null;
  priority?: 'default' | 'normal' | 'high';
  channelId?: string;
  badge?: number;
}

export class PushNotificationService {
  private static EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

  /**
   * Determine the appropriate Android channel ID based on notification category/type
   */
  private static getChannelId(category?: NotificationCategory, icon?: string): string {
    if (!category && icon) {
      if (icon.includes('credit-card') || icon.includes('rupee')) return 'codecraft-payments';
      if (icon.includes('shopping-bag') || icon.includes('package')) return 'codecraft-orders';
      if (icon.includes('download')) return 'codecraft-purchases';
      if (icon.includes('help') || icon.includes('message')) return 'codecraft-support';
    }

    switch (category) {
      case 'PAYMENT_SUCCESS':
      case 'PAYMENT_FAILED':
        return 'codecraft-payments';
      case 'ORDER_CONFIRMED':
        return 'codecraft-orders';
      case 'PURCHASE_AVAILABLE':
        return 'codecraft-purchases';
      case 'REFUND':
        return 'codecraft-payments';
      case 'SUPPORT':
        return 'codecraft-support';
      case 'ACCOUNT':
      case 'SYSTEM':
      default:
        return 'codecraft-updates';
    }
  }

  /**
   * Map priority to Expo push priority
   */
  private static mapPriority(priority?: string): 'default' | 'normal' | 'high' {
    if (priority === 'Critical' || priority === 'High') return 'high';
    if (priority === 'Low') return 'normal';
    return 'default';
  }

  /**
   * Check if notification is permitted according to student preferences.
   * Transactional notifications (payments, orders, security) are ALWAYS permitted.
   */
  private static isNotificationAllowed(
    notificationSettings: any,
    category?: NotificationCategory
  ): boolean {
    if (!notificationSettings) return true;

    // Transactional events are mandatory
    if (
      category === 'PAYMENT_SUCCESS' ||
      category === 'PAYMENT_FAILED' ||
      category === 'ORDER_CONFIRMED' ||
      category === 'PURCHASE_AVAILABLE' ||
      category === 'REFUND' ||
      category === 'ACCOUNT'
    ) {
      return true;
    }

    // Promotional / offer alerts
    if (category === 'SYSTEM' && notificationSettings.offers === false) {
      return false;
    }

    // Project alerts / recommendations
    if (notificationSettings.projectAlerts === false && category === 'SYSTEM') {
      return false;
    }

    return true;
  }

  /**
   * Send push notification to all active devices of a student
   */
  static async sendToStudentDevices(
    studentId: string | Types.ObjectId,
    notification: INotification
  ): Promise<void> {
    try {
      const sid = typeof studentId === 'string' ? new Types.ObjectId(studentId) : studentId;

      // 1. Fetch user to check notification settings
      const user = await User.findById(sid).select('notificationSettings');
      if (user && !this.isNotificationAllowed(user.notificationSettings, notification.category)) {
        return;
      }

      // 2. Fetch all active device tokens for the student
      const activeDevices = await DeviceToken.find({
        student: sid,
        isActive: true,
      });

      if (!activeDevices || activeDevices.length === 0) {
        return;
      }

      const channelId = this.getChannelId(notification.category, notification.icon);
      const pushPriority = this.mapPriority(notification.priority);

      // Safe, minimal payload (no private server keys or sensitive data)
      const dataPayload = {
        notificationId: notification._id.toString(),
        type: notification.type,
        category: notification.category || 'SYSTEM',
        referenceId: notification.referenceId || '',
        targetRoute: notification.targetRoute || '',
        actionUrl: notification.actionUrl || '',
      };

      const messages: PushPayload[] = [];
      const tokenMap: { [token: string]: string } = {};

      for (const device of activeDevices) {
        // Basic format check for Expo push token
        if (
          device.deviceToken &&
          (device.deviceToken.startsWith('ExponentPushToken') ||
            device.deviceToken.startsWith('ExpoPushToken') ||
            device.deviceToken.length > 10)
        ) {
          messages.push({
            to: device.deviceToken,
            title: notification.title,
            body: notification.message,
            data: dataPayload,
            sound: 'default',
            priority: pushPriority,
            channelId,
          });
          tokenMap[device.deviceToken] = device._id.toString();
        }
      }

      if (messages.length === 0) {
        return;
      }

      // 3. Send HTTP request to Expo Push API
      const response = await fetch(this.EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-Encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messages),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn('[PushNotificationService] Expo Push API HTTP Error:', response.status, errorText);
        return;
      }

      const result = await response.json();
      const tickets = result.data;

      // 4. Inspect tickets and deactivate invalid tokens if reported by Expo
      if (Array.isArray(tickets)) {
        for (let i = 0; i < tickets.length; i++) {
          const ticket = tickets[i];
          const token = Array.isArray(messages[i]?.to)
            ? (messages[i].to as string[])[0]
            : (messages[i]?.to as string);

          if (ticket.status === 'error') {
            console.warn(`[PushNotificationService] Ticket error for token ${token}:`, ticket.message, ticket.details);
            if (
              ticket.details?.error === 'DeviceNotRegistered' ||
              ticket.details?.error === 'InvalidCredentials'
            ) {
              // Token is no longer valid, deactivate in database
              await DeviceToken.updateOne(
                { deviceToken: token },
                { isActive: false, updatedAt: new Date() }
              );
            }
          } else {
            // Update lastUsedAt timestamp on successful push dispatch
            await DeviceToken.updateOne(
              { deviceToken: token },
              { lastUsedAt: new Date() }
            );
          }
        }
      }
    } catch (err: any) {
      // Non-blocking: push delivery failure should never break parent business transactions
      console.error('[PushNotificationService] Failed to deliver push notification:', err.message);
    }
  }
}
