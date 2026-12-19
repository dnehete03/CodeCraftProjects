import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICartItem {
  project: Types.ObjectId;
  quantity: number;
  price: number;
  discount: number; // percentage discount (0-100)
}

export interface ICart extends Document {
  student: Types.ObjectId;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const CartSchema = new Schema<ICart>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [CartItemSchema], default: [] },
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>('Cart', CartSchema);
