import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IRefund extends Document {
  studentId: Types.ObjectId;
  orderId: Types.ObjectId;
  paymentId: string;
  refundId?: string; // Razorpay refund ID
  refundAmount: number;
  refundReason: string;
  refundStatus: 'Pending' | 'Processing' | 'Approved' | 'Rejected' | 'Completed';
  refundSpeed?: 'normal' | 'instant';
  adminRemarks?: string;
  requestedAt: Date;
  approvedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    paymentId: { type: String, required: true },
    refundId: { type: String },
    refundAmount: { type: Number, required: true },
    refundReason: { type: String, required: true },
    refundStatus: {
      type: String,
      enum: ['Pending', 'Processing', 'Approved', 'Rejected', 'Completed'],
      default: 'Pending',
    },
    refundSpeed: { type: String, enum: ['normal', 'instant'], default: 'normal' },
    adminRemarks: { type: String },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const Refund = mongoose.model<IRefund>('Refund', RefundSchema);
