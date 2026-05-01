from fastapi import APIRouter, HTTPException, Query
from backend.services.weather_service import fetch_forecast
from backend.services.forecast_service import generate_extended_forecast
from backend.models.schemas import ForecastResponse, ExtendedForecastResponse

router = APIRouter(prefix="/forecast", tags=["Forecast"])


@router.get("/standard", response_model=ForecastResponse)
async def standard_forecast(
    lat: float = Query(...),
    lon: float = Query(...),
    city: str = Query(default="Unknown"),
):
    """
    Fetch 5-day / 3-hourly forecast from OpenWeatherMap 2.5 (free tier).
    Returned as hourly points + daily aggregates.
    """
    try:
        return await fetch_forecast(lat, lon, city)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/extended", response_model=ExtendedForecastResponse)
async def extended_forecast(
    lat: float = Query(...),
    lon: float = Query(...),
    city: str = Query(default="Unknown"),
    months: int = Query(default=3, ge=1, le=12, description="Number of months to forecast"),
    current_temp: float = Query(default=25.0, description="Current observed temperature in °C"),
    current_humidity: int = Query(default=60, description="Current observed humidity %"),
):
    """
    Generate a multi-month AI/statistical forecast.
    Uses latitude-based seasonal model anchored to current conditions.
    Confidence intervals are included for each month.
    """
    try:
        monthly = await generate_extended_forecast(
            lat=lat,
            lon=lon,
            months=months,
            current_temp=current_temp,
            current_humidity=current_humidity,
        )
        return ExtendedForecastResponse(
            city=city,
            lat=lat,
            lon=lon,
            months=months,
            monthly=monthly,
            model_info=(
                "Seasonal Climate Model v1.1 | "
                "Latitude-zone baseline + sinusoidal decomposition | "
                "Confidence degrades ~5.5% per month beyond month 1"
            ),
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))