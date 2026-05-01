import httpx
import os
from backend.models.schemas import (
    CurrentWeatherResponse,
    WeatherCondition,
    ForecastResponse,
    HourlyPoint,
    DailyPoint,
)

# We use OpenWeatherMap 2.5 API which is on the free tier.
# One Call 3.0 requires a paid subscription.
OWM_BASE = "https://api.openweathermap.org/data/2.5"


def _get_api_key() -> str:
    key = os.getenv("OPENWEATHER_API_KEY", "")
    if not key:
        raise RuntimeError("OPENWEATHER_API_KEY is not set in backend/.env")
    return key


def _parse_condition(weather_list: list) -> WeatherCondition:
    """Safely parse the weather condition list from OWM responses."""
    if not weather_list:
        return WeatherCondition(id=800, main="Clear", description="clear sky", icon="01d")
    w = weather_list[0]
    return WeatherCondition(
        id=w.get("id", 800),
        main=w.get("main", "Clear"),
        description=w.get("description", "clear sky"),
        icon=w.get("icon", "01d"),
    )


async def fetch_current_weather(
    lat: float, lon: float, city: str, country: str
) -> CurrentWeatherResponse:
    """
    Fetch current weather using OWM 2.5 /weather endpoint (free tier).
    Also fetches UV index from the separate /uvi endpoint.
    """
    api_key = _get_api_key()
    params = {"lat": lat, "lon": lon, "appid": api_key, "units": "metric"}

    async with httpx.AsyncClient(timeout=12.0) as client:
        weather_resp = await client.get(f"{OWM_BASE}/weather", params=params)
        weather_resp.raise_for_status()
        d = weather_resp.json()

        # UV index is a separate endpoint in 2.5
        uv_index = 0.0
        try:
            uv_resp = await client.get(
                f"{OWM_BASE}/uvi",
                params={"lat": lat, "lon": lon, "appid": api_key},
            )
            if uv_resp.status_code == 200:
                uv_index = float(uv_resp.json().get("value", 0.0))
        except Exception:
            uv_index = 0.0

    return CurrentWeatherResponse(
        city=city,
        country=country,
        lat=lat,
        lon=lon,
        temp=float(d["main"]["temp"]),
        feels_like=float(d["main"]["feels_like"]),
        temp_min=float(d["main"]["temp_min"]),
        temp_max=float(d["main"]["temp_max"]),
        humidity=int(d["main"]["humidity"]),
        pressure=int(d["main"]["pressure"]),
        wind_speed=float(d["wind"].get("speed", 0.0)),
        wind_deg=int(d["wind"].get("deg", 0)),
        visibility=int(d.get("visibility", 10000)),
        uv_index=uv_index,
        clouds=int(d["clouds"].get("all", 0)),
        condition=_parse_condition(d.get("weather", [])),
        sunrise=int(d["sys"]["sunrise"]),
        sunset=int(d["sys"]["sunset"]),
        timestamp=int(d["dt"]),
        timezone=int(d.get("timezone", 0)),
    )


async def fetch_forecast(lat: float, lon: float, city: str) -> ForecastResponse:
    """
    Fetch forecast using OWM 2.5 /forecast (free tier).
    Returns 3-hour interval data for 5 days (40 data points).
    We reformat into hourly points and aggregate into daily points.
    """
    api_key = _get_api_key()
    params = {"lat": lat, "lon": lon, "appid": api_key, "units": "metric"}

    async with httpx.AsyncClient(timeout=12.0) as client:
        resp = await client.get(f"{OWM_BASE}/forecast", params=params)
        resp.raise_for_status()
        data = resp.json()

    raw_list = data.get("list", [])

    # Build hourly points (each item is 3-hr interval — treat as hourly for display)
    hourly: list[HourlyPoint] = [
        HourlyPoint(
            timestamp=int(item["dt"]),
            temp=float(item["main"]["temp"]),
            feels_like=float(item["main"]["feels_like"]),
            humidity=int(item["main"]["humidity"]),
            wind_speed=float(item["wind"].get("speed", 0.0)),
            pop=float(item.get("pop", 0.0)),
            condition=_parse_condition(item.get("weather", [])),
        )
        for item in raw_list[:24]  # up to 72 hours (24 × 3hr)
    ]

    # Aggregate into daily buckets
    from collections import defaultdict
    import datetime

    daily_buckets: dict = defaultdict(list)
    for item in raw_list:
        day_key = datetime.datetime.utcfromtimestamp(item["dt"]).strftime("%Y-%m-%d")
        daily_buckets[day_key].append(item)

    daily: list[DailyPoint] = []
    for day_key in sorted(daily_buckets.keys()):
        items = daily_buckets[day_key]
        temps = [i["main"]["temp"] for i in items]
        humidities = [i["main"]["humidity"] for i in items]
        wind_speeds = [i["wind"].get("speed", 0.0) for i in items]
        pops = [i.get("pop", 0.0) for i in items]

        # Use midday item for condition icon
        midday = items[len(items) // 2]

        daily.append(
            DailyPoint(
                timestamp=int(items[0]["dt"]),
                temp_day=float(midday["main"]["temp"]),
                temp_night=float(items[-1]["main"]["temp"]),
                temp_min=float(min(temps)),
                temp_max=float(max(temps)),
                humidity=int(sum(humidities) / len(humidities)),
                wind_speed=float(sum(wind_speeds) / len(wind_speeds)),
                pop=float(max(pops)),
                uv_index=0.0,
                condition=_parse_condition(midday.get("weather", [])),
                summary=midday["weather"][0]["description"] if midday.get("weather") else "N/A",
            )
        )

    return ForecastResponse(city=city, lat=lat, lon=lon, hourly=hourly, daily=daily)