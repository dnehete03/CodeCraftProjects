import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  banner?: string;
  thumbnail?: string;
  image?: string; // Cloudinary URL
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  displayOrder?: number;
  featured?: boolean;
  projectCount?: number;
  status: 'active' | 'inactive';
  createdBy: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String },
    image: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    projectCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    icon: { type: String },
    banner: { type: String },
    thumbnail: { type: String },
    seoTitle: { type: String },
    seoDescription: { type: String },
    keywords: { type: [String] },
    displayOrder: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-generate slug from name if not provided (async form avoids `next` typing issues)
CategorySchema.pre('save', async function () {
  const doc = this as ICategory;
  if (!doc.slug && doc.name) {
    doc.slug = doc.name
      .toString()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-]/g, '');
  }
});

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
