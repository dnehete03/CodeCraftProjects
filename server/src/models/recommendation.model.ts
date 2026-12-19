import mongoose, { Document, Schema } from 'mongoose';

export interface IRecommendedItem {
  project: mongoose.Types.ObjectId;
  score: number;
  reason?: string;
}

export interface IRecommendation extends Document {
  student: mongoose.Types.ObjectId;
  recommendedProjects: IRecommendedItem[];
  updatedAt: Date;
}

const recommendationSchema = new Schema<IRecommendation>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    recommendedProjects: [
      {
        project: {
          type: Schema.Types.ObjectId,
          ref: 'Project',
          required: true,
        },
        score: {
          type: Number,
          required: true,
          default: 0,
        },
        reason: {
          type: String,
          default: 'Recommended for you',
        },
      },
    ],
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

export const Recommendation = mongoose.model<IRecommendation>('Recommendation', recommendationSchema);
