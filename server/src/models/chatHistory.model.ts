import mongoose, { Schema, Document } from 'mongoose';

export interface IChatHistory extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  role: 'user' | 'assistant' | 'system' | string;
  userType?: string;
  question: string;
  answer: string;
  contexts?: Array<{
    id: string;
    title?: string;
    source?: string;
    content: string;
    score?: number;
  }>;
  provider: string;
  tokensUsed: number;
  rating?: 'like' | 'dislike';
  feedbackText?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChatHistorySchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    sessionId: { type: String, required: true, index: true },
    role: { type: String, enum: ['user', 'assistant', 'system', 'Student', 'Admin', 'Guest', 'student', 'admin', 'guest'], default: 'user' },
    userType: { type: String, default: 'guest' },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    contexts: [
      {
        id: { type: String },
        title: { type: String },
        source: { type: String },
        content: { type: String },
        score: { type: Number },
      },
    ],
    provider: { type: String, default: 'RAG-Hybrid' },
    tokensUsed: { type: Number, default: 0 },
    rating: { type: String, enum: ['like', 'dislike'], required: false },
    feedbackText: { type: String, required: false },
  },
  {
    timestamps: true,
    collection: 'chatHistory',
  }
);

ChatHistorySchema.index({ userId: 1, createdAt: -1 });
ChatHistorySchema.index({ sessionId: 1, createdAt: -1 });

export const ChatHistory = mongoose.model<IChatHistory>('ChatHistory', ChatHistorySchema);
