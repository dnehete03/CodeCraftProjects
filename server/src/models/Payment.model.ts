import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPayment extends Document {
  studentId: Types.ObjectId;
  orderId?: Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;       // amount in paise (smallest unit)
  currency: string;     // 'INR'
  status: 'Pending' | 'Success' | 'Failed' | 'Refunded';
  paymentMethod?: string;
  receipt?: string;
  notes?: Record<string, string>;
  errorCode?: string;
  errorDescription?: string;
  subtotal?: number;
  discount?: number;
  gstPercentage?: number;
  gstAmount?: number;
  grandTotal?: number;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderId:   { type: Schema.Types.ObjectId, ref: 'Order' },
    razorpayOrderId:   { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount:    { type: Number, required: true },          // paise
    currency:  { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['Pending', 'Success', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    paymentMethod:    { type: String },
    receipt:          { type: String },
    notes:            { type: Map, of: String },
    errorCode:        { type: String },
    errorDescription: { type: String },
    subtotal:         { type: Number },
    discount:         { type: Number },
    gstPercentage:    { type: Number },
    gstAmount:        { type: Number },
    grandTotal:       { type: Number },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
