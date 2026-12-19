import mongoose, { Document, Schema } from 'mongoose';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface IProject extends Document {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  images: string[];
  zipFile: string;
  technologies: string[];
  features: string[];
  requirements: string[];
  price: number;
  discountPrice: number | null;
  status: 'Draft' | 'Published';
  featured: boolean;
  difficulty?: Difficulty;
  course?: string;
  featuredOrder?: number;
  views: number;

  downloads: number;
  purchaseCount: number;
  rating: number;
  reviewCount: number;
  isTrending: boolean;
  createdBy: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId;
  version: string;
  releaseNotes: string;
  releaseDate: Date;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    zipFile: {
      type: String,
      default: '',
    },
    technologies: {
      type: [String],
      required: [true, 'Technologies are required'],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'A project must have at least one technology.',
      },
    },
    features: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    discountPrice: {
      type: Number,
      default: null,
      validate: {
        validator: function (this: any, value: number | null) {
          if (value === null) return true;
          return value < this.price;
        },
        message: 'Discount price must be less than the regular price.',
      },
    },
    status: {
      type: String,
      enum: ['Draft', 'Published'],
      default: 'Draft',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    course: {
      type: String,
      default: '',
    },
    featuredOrder: {

      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    purchaseCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    version: {
      type: String,
      default: '1.0.0',
    },
    releaseNotes: {
      type: String,
      default: 'Initial release',
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
    seoTitle: {
      type: String,
      default: '',
    },
    seoDescription: {
      type: String,
      default: '',
    },
    canonicalUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for optimized searching
projectSchema.index({ title: 'text', shortDescription: 'text', description: 'text', technologies: 'text' });
projectSchema.index({ category: 1 });
projectSchema.index({ price: 1 });
projectSchema.index({ rating: -1 });
projectSchema.index({ purchaseCount: -1 });
projectSchema.index({ status: 1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
