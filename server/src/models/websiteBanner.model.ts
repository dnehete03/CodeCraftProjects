import mongoose, { Document, Schema } from 'mongoose';

export interface IWebsiteBanner extends Document {
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteBannerSchema = new Schema<IWebsiteBanner>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true },
    description: { type: String, trim: true },
    buttonText: { type: String, trim: true },
    buttonLink: { type: String, trim: true },
    image: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const WebsiteBanner = mongoose.model<IWebsiteBanner>('WebsiteBanner', WebsiteBannerSchema);
