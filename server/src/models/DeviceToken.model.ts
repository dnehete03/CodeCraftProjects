import mongoose, { Document, Schema, Types } from 'mongoose';

export type DevicePlatform = 'android' | 'ios' | 'web';

export interface IDeviceToken extends Document {
  student: Types.ObjectId;
  deviceToken: string;
  platform: DevicePlatform;
  deviceInfo?: {
    brand?: string;
    model?: string;
    osVersion?: string;
    appVersion?: string;
    deviceId?: string;
  };
  isActive: boolean;
  lastUsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const deviceTokenSchema = new Schema<IDeviceToken>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    deviceToken: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    platform: {
      type: String,
      enum: ['android', 'ios', 'web'],
      default: 'android',
    },
    deviceInfo: {
      brand: { type: String, trim: true },
      model: { type: String, trim: true },
      osVersion: { type: String, trim: true },
      appVersion: { type: String, trim: true },
      deviceId: { type: String, trim: true },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast lookup of active devices per student
deviceTokenSchema.index({ student: 1, isActive: 1 });

export const DeviceToken = mongoose.model<IDeviceToken>('DeviceToken', deviceTokenSchema);
