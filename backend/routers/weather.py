from fastapi import APIRouter, HTTPException, Query
from backend.services.weather_service import fetch_current_weather
from backend.services.geocoding_service import (
    detect_location_from_ip,
    geocode_city,
    reverse_geocode,
)
from backend.models.schemas import CurrentWeatherResponse, GeoLocation

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get("/detect-location", response_model=GeoLocation)
async def detect_location():
    """Auto-detect user location from their IP address."""
    try:
        return await detect_location_from_ip()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/search-city", response_model=GeoLocation)
async def search_city(q: str = Query(..., min_length=2, description="City name")):
    """Geocode a city name to coordinates."""
    try:
        return await geocode_city(q)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/reverse-geocode", response_model=GeoLocation)
async def reverse_geocode_endpoint(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
):
    """Convert coordinates to city name."""
    try:
        return await reverse_geocode(lat, lon)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/current", response_model=CurrentWeatherResponse)
async def current_weather(
    lat: float = Query(...),
    lon: float = Query(...),
    city: str = Query(default="Unknown"),
    country: str = Query(default=""),
):
    """Fetch live current weather for given coordinates."""
    try:
        return await fetch_current_weather(lat, lon, city, country)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))