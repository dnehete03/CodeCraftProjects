import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IOrderProject {
  projectId: Types.ObjectId;
  title: string;
  price: number;
  downloadUrl?: string;
}

export interface IOrder extends Document {
  studentId: Types.ObjectId;
  projects: IOrderProject[];
  totalAmount: number;
  paymentStatus: 'Pending' | 'Completed' | 'Failed' | 'Refunded' | 'pending' | 'completed' | 'failed' | 'refunded' | 'Refund Requested' | 'Refund Approved' | 'Refund Rejected' | 'Cancelled';
  orderStatus: 'Processing' | 'Completed' | 'Cancelled' | 'processing' | 'completed' | 'cancelled';
  paymentMethod: string;
  transactionId?: string;
  refundStatus: 'Not Requested' | 'Requested' | 'Approved' | 'Rejected';
  downloadAccess: boolean;
  subtotal?: number;
  discount?: number;
  gstPercentage?: number;
  gstAmount?: number;
  grandTotal?: number;
  createdAt: Date;
  updatedAt: Date;
}

const OrderProjectSchema = new Schema<IOrderProject>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    downloadUrl: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projects: { type: [OrderProjectSchema], default: [] },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded', 'pending', 'completed', 'failed', 'refunded', 'Refund Requested', 'Refund Approved', 'Refund Rejected', 'Cancelled'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: ['Processing', 'Completed', 'Cancelled', 'processing', 'completed', 'cancelled'],
      default: 'Processing',
    },
    paymentMethod: { type: String, required: true, default: 'UPI' },
    transactionId: { type: String, default: () => `TXN_${Date.now()}_${Math.floor(Math.random() * 1000)}` },
    refundStatus: {
      type: String,
      enum: ['Not Requested', 'Requested', 'Approved', 'Rejected'],
      default: 'Not Requested',
    },
    downloadAccess: { type: Boolean, default: true },
    subtotal: { type: Number },
    discount: { type: Number },
    gstPercentage: { type: Number },
    gstAmount: { type: Number },
    grandTotal: { type: Number },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
