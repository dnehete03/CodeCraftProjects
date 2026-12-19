import mongoose, { Document, Schema } from 'mongoose';

export interface ITechnology extends Document {
  name: string;
  slug: string;
  description?: string;
  icon?: string; // Cloudinary URL
  banner?: string; // Cloudinary URL
  thumbnail?: string; // Cloudinary URL
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  displayOrder?: number;
  featured?: boolean;
  status: 'published' | 'draft' | 'archived' | 'hidden';
  createdBy: mongoose.Types.ObjectId;
  updatedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TechnologySchema = new Schema<ITechnology>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String },
    icon: { type: String },
    banner: { type: String },
    thumbnail: { type: String },
    seoTitle: { type: String },
    seoDescription: { type: String },
    keywords: { type: [String] },
    displayOrder: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft', 'archived', 'hidden'], default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Technology = mongoose.model<ITechnology>('Technology', TechnologySchema);
