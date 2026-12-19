import pytest
from prediction_service import prediction_service
from forecast_service import ForecastService
from insight_service import insight_service

def test_predict_future_sales():
    history = [{"date": "2026-08-01", "revenue": 100.0}, {"date": "2026-08-02", "revenue": 150.0}]
    predictions = prediction_service.predict_revenue(history)
    assert "next_day" in predictions
    assert "next_month" in predictions
    assert predictions["next_day"] >= 0

def test_generate_sales_forecast():
    data = {
        "daily_history": [{"date": "2026-08-01", "value": 500.0}],
        "monthly_history": [{"month": "2026-08", "value": 15000.0}]
    }
    forecast = ForecastService.generate_forecast(data)
    assert "daily_forecast" in forecast
    assert "monthly_forecast" in forecast

def test_generate_insights_and_alerts():
    insights = insight_service.generate_insights({
        "revenue_growth": 15.5,
        "active_students": 120,
        "retention_rate": 25.0,
        "top_category": "Web Development",
        "top_tech": "React",
        "worst_category": "General",
        "refund_pct": 1.5,
        "anomalies": []
    })
    assert isinstance(insights, dict)
    assert "insights" in insights
    assert "recommendations" in insights
