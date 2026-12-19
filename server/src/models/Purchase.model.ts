// server/src/models/Purchase.model.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPurchase extends Document {
  student: Types.ObjectId;
  project: Types.ObjectId;
  order: Types.ObjectId;
  paymentId: string;
  purchaseDate: Date;
  downloadCount: number;
  lastDownload?: Date;
  status: 'active' | 'expired' | 'blocked';
}

const PurchaseSchema = new Schema<IPurchase>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    paymentId: { type: String, required: true },
    purchaseDate: { type: Date, default: Date.now },
    downloadCount: { type: Number, default: 0 },
    lastDownload: { type: Date },
    status: { type: String, enum: ['active', 'expired', 'blocked'], default: 'active' },
  },
  { timestamps: true }
);

export const Purchase = mongoose.model<IPurchase>('Purchase', PurchaseSchema);
