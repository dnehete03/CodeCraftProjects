import pytest
from forecast_service import ForecastService

def test_forecast_sequence():
    values = [10.0, 20.0, 30.0, 40.0, 50.0]
    forecast = ForecastService._forecast_sequence(values, 3)
    assert len(forecast) == 3
    assert forecast[0] >= 50.0

def test_generate_forecast():
    data = {
        "daily_history": [{"date": "2026-08-01", "value": 100.0}],
        "weekly_history": [{"week": "Week 1", "value": 700.0}],
        "monthly_history": [{"month": "2026-07", "value": 3000.0}],
        "yearly_history": [{"year": "2025", "value": 36000.0}],
    }
    result = ForecastService.generate_forecast(data)
    assert "daily_forecast" in result
    assert "weekly_forecast" in result
    assert "monthly_forecast" in result
    assert "yearly_forecast" in result
    assert "growth_trend" in result
    assert len(result["daily_forecast"]) == 30
