import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IWishlist extends Document {
  student: Types.ObjectId;
  projects: Types.ObjectId[]; // references to Project
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
  },
  { timestamps: true }
);

export const Wishlist = mongoose.model<IWishlist>('Wishlist', WishlistSchema);
