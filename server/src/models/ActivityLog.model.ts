import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IActivityLog extends Document {
  action: string;
  module: string;
  description: string;
  user: Types.ObjectId;
  userModel: 'User';
  ipAddress?: string;
  browser?: string;
  os?: string;
  device?: string;
  location?: string;
  status: 'success' | 'failed' | 'warning';
  details?: Record<string, any>;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    action: { type: String, required: true },
    module: { type: String, default: 'General' },
    description: { type: String, default: '' },
    user: { type: Schema.Types.ObjectId, refPath: 'userModel', required: true },
    userModel: { type: String, required: true, enum: ['User'], default: 'User' },
    ipAddress: { type: String, default: '127.0.0.1' },
    browser: { type: String, default: 'Unknown' },
    os: { type: String, default: 'Unknown' },
    device: { type: String, default: 'Desktop' },
    location: { type: String, default: 'Unknown' },
    status: { type: String, enum: ['success', 'failed', 'warning'], default: 'success' },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({ user: 1, createdAt: -1 });
ActivityLogSchema.index({ action: 1 });
ActivityLogSchema.index({ module: 1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
