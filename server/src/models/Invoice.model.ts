import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInvoiceProject {
  projectId: Types.ObjectId;
  projectName: string;
  price: number;
  discount: number;
  quantity: number;
  subtotal: number;
  gstAmount: number;
  total: number;
}

export interface IInvoice extends Document {
  invoiceNumber: string; // CC-2026-000001
  studentId: Types.ObjectId;
  orderId: Types.ObjectId;
  paymentId: string;
  projects: IInvoiceProject[];
  subtotal: number;
  discount: number;
  gstPercentage: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalAmount: number;
  currency: string;
  invoicePdf?: string; // local server file path or URL
  invoiceStatus: 'Paid' | 'Unpaid' | 'Refunded';
  studentGstNumber?: string;
  billingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceProjectSchema = new Schema<IInvoiceProject>({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  projectName: { type: String, required: true },
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 },
  subtotal: { type: Number, required: true },
  gstAmount: { type: Number, required: true },
  total: { type: Number, required: true },
});

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    paymentId: { type: String, required: true },
    projects: [InvoiceProjectSchema],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    gstPercentage: { type: Number, default: 18 },
    gstAmount: { type: Number, required: true },
    cgst: { type: Number, default: 0 },
    sgst: { type: Number, default: 0 },
    igst: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    invoicePdf: { type: String },
    invoiceStatus: { type: String, enum: ['Paid', 'Unpaid', 'Refunded'], default: 'Paid' },
    studentGstNumber: { type: String },
    billingAddress: {
      line1: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String },
    },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
