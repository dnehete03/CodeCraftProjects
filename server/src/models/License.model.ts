import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILicense extends Document {
  licenseKey: string;
  studentId: Types.ObjectId;
  orderId: Types.ObjectId;
  projectId: Types.ObjectId;
  issueDate: Date;
  expiryDate: Date;
  licenseStatus: 'Active' | 'Expired' | 'Blocked' | 'Revoked';
  activationCount: number;
  maxActivations: number;
  createdAt: Date;
  updatedAt: Date;
}

const LicenseSchema = new Schema<ILicense>(
  {
    licenseKey: { type: String, required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    issueDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, required: true },
    licenseStatus: {
      type: String,
      enum: ['Active', 'Expired', 'Blocked', 'Revoked'],
      default: 'Active',
    },
    activationCount: { type: Number, default: 0 },
    maxActivations: { type: Number, default: 5 },
  },
  { timestamps: true }
);

export const License = mongoose.model<ILicense>('License', LicenseSchema);
