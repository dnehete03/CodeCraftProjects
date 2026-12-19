import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDownload extends Document {
  studentId: Types.ObjectId;
  projectId: Types.ObjectId;
  orderId: Types.ObjectId;
  licenseId: Types.ObjectId;
  downloadCount: number;
  downloadDate: Date;
  ipAddress: string;
  deviceInfo: string;
  status: 'Completed' | 'Failed' | 'Blocked';
  createdAt: Date;
  updatedAt: Date;
}

const DownloadSchema = new Schema<IDownload>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    licenseId: { type: Schema.Types.ObjectId, ref: 'License', required: true },
    downloadCount: { type: Number, default: 1 },
    downloadDate: { type: Date, default: Date.now },
    ipAddress: { type: String, required: true },
    deviceInfo: { type: String, required: true },
    status: {
      type: String,
      enum: ['Completed', 'Failed', 'Blocked'],
      default: 'Completed',
    },
  },
  { timestamps: true }
);

export const Download = mongoose.model<IDownload>('Download', DownloadSchema);
