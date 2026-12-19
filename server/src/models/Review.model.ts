import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  studentId: Types.ObjectId;
  projectId: Types.ObjectId;
  rating: number;
  comment: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminResponse: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
