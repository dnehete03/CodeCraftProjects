import mongoose, { Schema, Document } from 'mongoose';

export interface IKnowledgeBase extends Document {
  title: string;
  content: string;
  source: string; // e.g. 'Project', 'FAQ', 'RefundPolicy', 'Terms', 'Documentation'
  sourceId?: string;
  category?: string;
  embeddingId?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  isIndexed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KnowledgeBaseSchema: Schema = new Schema(
  {
    title: { type: String, required: true, index: true },
    content: { type: String, required: true },
    source: { type: String, required: true, index: true },
    sourceId: { type: String, required: false },
    category: { type: String, default: 'General', index: true },
    embeddingId: { type: String, required: false },
    tags: [{ type: String }],
    metadata: { type: Schema.Types.Mixed, default: {} },
    isIndexed: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: 'knowledgeBase',
  }
);

KnowledgeBaseSchema.index({ source: 1, sourceId: 1 });

export const KnowledgeBase = mongoose.model<IKnowledgeBase>('KnowledgeBase', KnowledgeBaseSchema);
