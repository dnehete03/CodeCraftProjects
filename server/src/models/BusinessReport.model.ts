import mongoose, { Document, Schema } from 'mongoose';

export interface IBusinessReport extends Document {
  reportType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: Date;
  endDate: Date;
  summary: {
    highlights: string[];
    risks: string[];
    opportunities: string[];
    actionItems: string[];
  };
  metrics: any;
  generatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const BusinessReportSchema = new Schema<IBusinessReport>(
  {
    reportType: { type: String, required: true, enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'] },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    summary: {
      highlights: { type: [String], default: [] },
      risks: { type: [String], default: [] },
      opportunities: { type: [String], default: [] },
      actionItems: { type: [String], default: [] },
    },
    metrics: { type: Schema.Types.Mixed, default: {} },
    generatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'businessReports' }
);

export const BusinessReport = mongoose.model<IBusinessReport>('BusinessReport', BusinessReportSchema);
