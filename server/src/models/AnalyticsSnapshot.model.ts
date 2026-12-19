import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalyticsSnapshot extends Document {
  snapshotDate: Date;
  overview: any;
  revenue: any;
  orders: any;
  students: any;
  categories: any[];
  projects: any[];
  createdAt: Date;
}

const AnalyticsSnapshotSchema = new Schema<IAnalyticsSnapshot>(
  {
    snapshotDate: { type: Date, required: true, default: Date.now },
    overview: { type: Schema.Types.Mixed, required: true },
    revenue: { type: Schema.Types.Mixed, required: true },
    orders: { type: Schema.Types.Mixed, required: true },
    students: { type: Schema.Types.Mixed, required: true },
    categories: { type: [] as any, default: [] },
    projects: { type: [] as any, default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'analyticsSnapshots' }
);

export const AnalyticsSnapshot = mongoose.model<IAnalyticsSnapshot>('AnalyticsSnapshot', AnalyticsSnapshotSchema);
