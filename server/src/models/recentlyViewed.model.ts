import mongoose, { Document, Schema } from 'mongoose';

export interface IRecentlyViewed extends Document {
  student: mongoose.Types.ObjectId;
  project: mongoose.Types.ObjectId;
  createdAt: Date;
}

const recentlyViewedSchema = new Schema<IRecentlyViewed>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

recentlyViewedSchema.index({ student: 1, project: 1 }, { unique: true });
recentlyViewedSchema.index({ student: 1, createdAt: -1 });

export const RecentlyViewed = mongoose.model<IRecentlyViewed>('RecentlyViewed', recentlyViewedSchema);
