import mongoose, { Document, Schema } from 'mongoose';

export interface IAiInsightItem {
  text: string;
  category: string;
  impact: 'positive' | 'negative' | 'neutral';
}

export interface IAiRecommendationItem {
  text: string;
  actionType: string;
  impactScore: number;
}

export interface IAiAlertItem {
  type: string;
  severity: 'low' | 'medium' | 'high';
  text: string;
}

export interface IAiInsight extends Document {
  insights: IAiInsightItem[];
  recommendations: IAiRecommendationItem[];
  alerts: IAiAlertItem[];
  createdAt: Date;
}

const AiInsightSchema = new Schema<IAiInsight>(
  {
    insights: [
      {
        text: { type: String, required: true },
        category: { type: String, required: true },
        impact: { type: String, enum: ['positive', 'negative', 'neutral'], required: true },
      },
    ],
    recommendations: [
      {
        text: { type: String, required: true },
        actionType: { type: String, required: true },
        impactScore: { type: Number, required: true },
      },
    ],
    alerts: [
      {
        type: { type: String, required: true },
        severity: { type: String, enum: ['low', 'medium', 'high'], required: true },
        text: { type: String, required: true },
      },
    ],
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'aiInsights' }
);

export const AiInsight = mongoose.model<IAiInsight>('AiInsight', AiInsightSchema);
