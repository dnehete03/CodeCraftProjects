import mongoose, { Document, Schema } from 'mongoose';

export interface ISearchHistory extends Document {
  student: mongoose.Types.ObjectId;
  keyword: string;
  createdAt: Date;
}

const searchHistorySchema = new Schema<ISearchHistory>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    keyword: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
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

searchHistorySchema.index({ student: 1, createdAt: -1 });
searchHistorySchema.index({ keyword: 1 });

export const SearchHistory = mongoose.model<ISearchHistory>('SearchHistory', searchHistorySchema);
