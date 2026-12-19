import mongoose, { Schema, Document } from 'mongoose';

export interface IEmbeddingsMetadata extends Document {
  vectorId: string;
  sourceType: string;
  contentHash: string;
  dimensions: number;
  status: 'pending' | 'indexed' | 'failed';
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmbeddingsMetadataSchema: Schema = new Schema(
  {
    vectorId: { type: String, required: true, unique: true, index: true },
    sourceType: { type: String, required: true },
    contentHash: { type: String, required: true },
    dimensions: { type: Number, default: 384 },
    status: { type: String, enum: ['pending', 'indexed', 'failed'], default: 'indexed' },
    errorMessage: { type: String },
  },
  {
    timestamps: true,
    collection: 'embeddingsMetadata',
  }
);

export const EmbeddingsMetadata = mongoose.model<IEmbeddingsMetadata>(
  'EmbeddingsMetadata',
  EmbeddingsMetadataSchema
);
