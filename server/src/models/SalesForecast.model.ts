import mongoose, { Document, Schema } from 'mongoose';

export interface ISalesForecast extends Document {
  forecastType: 'daily' | 'weekly' | 'monthly' | 'yearly';
  forecastPoints: Array<{ date: Date; value: number }>;
  growthTrend: number;
  createdAt: Date;
}

const SalesForecastSchema = new Schema<ISalesForecast>(
  {
    forecastType: { type: String, required: true, enum: ['daily', 'weekly', 'monthly', 'yearly'] },
    forecastPoints: [
      {
        date: { type: Date, required: true },
        value: { type: Number, required: true },
      },
    ],
    growthTrend: { type: Number, required: true, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'salesForecasts' }
);

export const SalesForecast = mongoose.model<ISalesForecast>('SalesForecast', SalesForecastSchema);
