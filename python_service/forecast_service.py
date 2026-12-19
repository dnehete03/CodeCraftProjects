import numpy as np
from typing import List, Dict, Any
from datetime import datetime, timedelta

class ForecastService:
    @staticmethod
    def _forecast_sequence(values: List[float], count: int) -> List[float]:
        """Fits a linear trend line to values and returns future predictions."""
        if not values:
            return [0.0] * count
        if len(values) < 2:
            return [float(values[0])] * count

        x = np.arange(len(values))
        y = np.array(values)
        slope, intercept = np.polyfit(x, y, 1)

        forecasted = []
        n = len(values)
        for i in range(n, n + count):
            val = slope * i + intercept
            forecasted.append(round(max(float(val), 0.0), 2))
        return forecasted

    @classmethod
    def generate_forecast(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Receives daily, weekly, monthly, and yearly historical points,
        returns historical and future forecasted points, plus the growth trend.
        """
        daily_history = data.get('daily_history', [])
        weekly_history = data.get('weekly_history', [])
        monthly_history = data.get('monthly_history', [])
        yearly_history = data.get('yearly_history', [])

        # 1. Daily Forecast (Next 30 Days)
        daily_vals = [float(x.get('value', 0.0)) for x in daily_history]
        daily_forecasted_vals = cls._forecast_sequence(daily_vals, 30)
        
        # Extrapolate dates
        last_daily_date_str = daily_history[-1].get('date') if daily_history else None
        last_date = datetime.now()
        if last_daily_date_str:
            try:
                last_date = datetime.strptime(last_daily_date_str.split('T')[0], "%Y-%m-%d")
            except Exception:
                pass
        
        daily_forecast = []
        for i, val in enumerate(daily_forecasted_vals):
            next_date = last_date + timedelta(days=i + 1)
            daily_forecast.append({
                "date": next_date.strftime("%Y-%m-%d"),
                "value": val
            })

        # 2. Weekly Forecast (Next 12 Weeks)
        weekly_vals = [float(x.get('value', 0.0)) for x in weekly_history]
        weekly_forecasted_vals = cls._forecast_sequence(weekly_vals, 12)
        weekly_forecast = []
        for i, val in enumerate(weekly_forecasted_vals):
            weekly_forecast.append({
                "week": f"Week +{i + 1}",
                "value": val
            })

        # 3. Monthly Forecast (Next 12 Months)
        monthly_vals = [float(x.get('value', 0.0)) for x in monthly_history]
        monthly_forecasted_vals = cls._forecast_sequence(monthly_vals, 12)
        monthly_forecast = []
        for i, val in enumerate(monthly_forecasted_vals):
            monthly_forecast.append({
                "month": f"Month +{i + 1}",
                "value": val
            })

        # 4. Yearly Forecast (Next 3 Years)
        yearly_vals = [float(x.get('value', 0.0)) for x in yearly_history]
        yearly_forecasted_vals = cls._forecast_sequence(yearly_vals, 3)
        yearly_forecast = []
        for i, val in enumerate(yearly_forecasted_vals):
            yearly_forecast.append({
                "year": f"Year +{i + 1}",
                "value": val
            })

        # 5. Calculate Growth Trend
        growth_trend = 0.0
        if len(monthly_vals) >= 2:
            x = np.arange(len(monthly_vals))
            y = np.array(monthly_vals)
            slope, intercept = np.polyfit(x, y, 1)
            # Find the trend values at start and end of history
            start_trend = intercept
            end_trend = slope * (len(monthly_vals) - 1) + intercept
            if start_trend > 0:
                growth_trend = round(((end_trend - start_trend) / start_trend) * 100, 2)
            else:
                growth_trend = 0.0

        return {
            "daily_forecast": daily_forecast,
            "weekly_forecast": weekly_forecast,
            "monthly_forecast": monthly_forecast,
            "yearly_forecast": yearly_forecast,
            "growth_trend": growth_trend
        }

forecast_service = ForecastService()
