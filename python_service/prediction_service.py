import numpy as np
from typing import List, Dict, Any

class PredictionService:
    @staticmethod
    def predict_revenue(history: List[Dict[str, Any]]) -> Dict[str, float]:
        """
        Takes a list of daily revenue data: [{'date': 'YYYY-MM-DD', 'revenue': 123.0}]
        Fits a linear trend line using NumPy, and predicts:
        - next_day
        - next_week
        - next_month
        - next_quarter
        - next_year
        """
        if not history or len(history) < 2:
            # Fallback when history is empty or too short
            avg_rev = sum(item.get('revenue', 0.0) for item in history) / max(len(history), 1)
            return {
                "next_day": float(avg_rev),
                "next_week": float(avg_rev * 7),
                "next_month": float(avg_rev * 30),
                "next_quarter": float(avg_rev * 90),
                "next_year": float(avg_rev * 365)
            }

        # Extract values
        revenues = [float(item.get('revenue', 0.0)) for item in history]
        x = np.arange(len(revenues))
        y = np.array(revenues)

        # Fit linear polynomial y = mx + c
        slope, intercept = np.polyfit(x, y, 1)

        def predict_val(index: int) -> float:
            val = slope * index + intercept
            return max(float(val), 0.0) # Ensure we don't predict negative revenue

        n = len(revenues)
        
        # Predict Next Day (day N)
        next_day = predict_val(n)

        # Predict Next Week (sum of days N to N+6)
        next_week = sum(predict_val(i) for i in range(n, n + 7))

        # Predict Next Month (sum of days N to N+29)
        next_month = sum(predict_val(i) for i in range(n, n + 30))

        # Predict Next Quarter (sum of days N to N+89)
        next_quarter = sum(predict_val(i) for i in range(n, n + 90))

        # Predict Next Year (sum of days N to N+364)
        next_year = sum(predict_val(i) for i in range(n, n + 365))

        return {
            "next_day": round(next_day, 2),
            "next_week": round(next_week, 2),
            "next_month": round(next_month, 2),
            "next_quarter": round(next_quarter, 2),
            "next_year": round(next_year, 2)
        }

prediction_service = PredictionService()
