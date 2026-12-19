import mongoose, { Document, Schema } from 'mongoose';

export interface ISocial extends Document {
  platform: string;
  url: string;
  status: 'active' | 'inactive';
}

const SocialSchema = new Schema<ISocial>(
  {
    platform: { type: String, required: true, unique: true, trim: true },
    url: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

export const Social = mongoose.model<ISocial>('Social', SocialSchema);
