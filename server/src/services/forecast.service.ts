import axios from 'axios';
import { SalesForecast } from '../models/SalesForecast.model';
import { cacheService } from './cache.service';

export class ForecastService {
  private static get baseUrl(): string {
    return process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
  }

  public static async getForecastAndPrediction(
    dailyHistory: any[],
    weeklyHistory: any[],
    monthlyHistory: any[],
    yearlyHistory: any[]
  ): Promise<any> {
    const cacheKey = 'analytics:forecast';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    try {
      // 1. Fetch forecast from Python Microservice
      const forecastResponse = await axios.post(`${this.baseUrl}/analytics/forecast`, {
        daily_history: dailyHistory,
        weekly_history: weeklyHistory,
        monthly_history: monthlyHistory,
        yearly_history: yearlyHistory,
      });

      // 2. Fetch predictions
      const predictionResponse = await axios.post(`${this.baseUrl}/analytics/predict`, {
        history: dailyHistory,
      });

      const forecastData = forecastResponse.data.forecast;
      const predictionData = predictionResponse.data.prediction;

      const result = {
        forecast: forecastData,
        prediction: predictionData,
      };

      // Store in DB for historical tracking
      await SalesForecast.create({
        forecastType: 'monthly',
        forecastPoints: forecastData.monthly_forecast.map((pt: any, i: number) => ({
          date: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000),
          value: pt.value,
        })),
        growthTrend: forecastData.growth_trend,
      });

      // Cache for 1 hour
      await cacheService.set(cacheKey, result, 3600);
      return result;
    } catch (error) {
      console.error('[ForecastService] Error calling Python forecast microservice, using mathematical fallback:', error);
      // Math fallback
      const monthlyVals = monthlyHistory.map(h => h.value);
      const avgMonthly = monthlyVals.length > 0 ? monthlyVals.reduce((a, b) => a + b, 0) / monthlyVals.length : 1000;
      
      const fallbackResult = {
        forecast: {
          daily_forecast: Array.from({ length: 30 }, (_, i) => ({ date: `Day +${i+1}`, value: Math.round(avgMonthly / 30) })),
          weekly_forecast: Array.from({ length: 12 }, (_, i) => ({ week: `Week +${i+1}`, value: Math.round(avgMonthly / 4) })),
          monthly_forecast: Array.from({ length: 12 }, (_, i) => ({ month: `Month +${i+1}`, value: Math.round(avgMonthly) })),
          yearly_forecast: Array.from({ length: 3 }, (_, i) => ({ year: `Year +${i+1}`, value: Math.round(avgMonthly * 12) })),
          growth_trend: 0.0,
        },
        prediction: {
          next_day: Math.round(avgMonthly / 30),
          next_week: Math.round(avgMonthly / 4),
          next_month: Math.round(avgMonthly),
          next_quarter: Math.round(avgMonthly * 3),
          next_year: Math.round(avgMonthly * 12),
        }
      };
      return fallbackResult;
    }
  }
}
