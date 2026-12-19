import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationType = 'Success' | 'Error' | 'Warning' | 'Info';
export type NotificationPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type NotificationCategory =
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'ORDER_CONFIRMED'
  | 'PURCHASE_AVAILABLE'
  | 'REFUND'
  | 'SUPPORT'
  | 'ACCOUNT'
  | 'SYSTEM';

export interface INotification extends Document {
  student: Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  category?: NotificationCategory;
  referenceId?: string;
  targetRoute?: string;
  icon?: string;
  read: boolean;
  isRead: boolean;
  actionUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['Success', 'Error', 'Warning', 'Info'],
      default: 'Info',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    category: {
      type: String,
      enum: [
        'PAYMENT_SUCCESS',
        'PAYMENT_FAILED',
        'ORDER_CONFIRMED',
        'PURCHASE_AVAILABLE',
        'REFUND',
        'SUPPORT',
        'ACCOUNT',
        'SYSTEM',
      ],
      default: 'SYSTEM',
    },
    referenceId: { type: String, default: '' },
    targetRoute: { type: String, default: '' },
    icon: { type: String, default: 'bell' },
    read: { type: Boolean, default: false, index: true },
    isRead: { type: Boolean, default: false },
    actionUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

notificationSchema.index({ student: 1, read: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
