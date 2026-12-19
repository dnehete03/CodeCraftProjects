import mongoose, { Document, Schema } from 'mongoose';

export interface IAIPromptHistory extends Document {
  admin: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  prompt: string;
  response: string;
  provider: 'openai' | 'gemini' | 'fallback';
  actionType: string;
  tokensUsed: number;
  createdAt: Date;
}

const aiPromptHistorySchema = new Schema<IAIPromptHistory>(
  {
    admin: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: false,
    },
    prompt: {
      type: String,
      required: true,
    },
    response: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      enum: ['openai', 'gemini', 'fallback'],
      default: 'gemini',
    },
    actionType: {
      type: String,
      required: true,
      index: true,
    },
    tokensUsed: {
      type: Number,
      default: 0,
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

aiPromptHistorySchema.index({ admin: 1, createdAt: -1 });

export const AIPromptHistory = mongoose.model<IAIPromptHistory>(
  'AIPromptHistory',
  aiPromptHistorySchema,
  'aiPrompts'
);
