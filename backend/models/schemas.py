from pydantic import BaseModel
from typing import Optional, List


# ── Request Models ────────────────────────────────────────────────────────────

class LocationRequest(BaseModel):
    lat: float
    lon: float
    city: Optional[str] = None


# ── Shared Sub-Models ─────────────────────────────────────────────────────────

class WeatherCondition(BaseModel):
    id: int
    main: str
    description: str
    icon: str


# ── Response Models ───────────────────────────────────────────────────────────

class GeoLocation(BaseModel):
    city: str
    country: str
    lat: float
    lon: float
    region: Optional[str] = None


class CurrentWeatherResponse(BaseModel):
    city: str
    country: str
    lat: float
    lon: float
    temp: float
    feels_like: float
    temp_min: float
    temp_max: float
    humidity: int
    pressure: int
    wind_speed: float
    wind_deg: int
    visibility: int
    uv_index: float
    clouds: int
    condition: WeatherCondition
    sunrise: int
    sunset: int
    timestamp: int
    timezone: int


class HourlyPoint(BaseModel):
    timestamp: int
    temp: float
    feels_like: float
    humidity: int
    wind_speed: float
    pop: float
    condition: WeatherCondition


class DailyPoint(BaseModel):
    timestamp: int
    temp_day: float
    temp_night: float
    temp_min: float
    temp_max: float
    humidity: int
    wind_speed: float
    pop: float
    uv_index: float
    condition: WeatherCondition
    summary: str


class MonthlyPoint(BaseModel):
    month: str
    temp_avg: float
    temp_min: float
    temp_max: float
    rainfall_mm: float
    confidence: float


class ForecastResponse(BaseModel):
    city: str
    lat: float
    lon: float
    hourly: List[HourlyPoint]
    daily: List[DailyPoint]


class ExtendedForecastResponse(BaseModel):
    city: str
    lat: float
    lon: float
    months: int
    monthly: List[MonthlyPoint]
    model_info: str