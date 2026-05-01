import httpx
import os
from backend.models.schemas import GeoLocation


async def detect_location_from_ip() -> GeoLocation:
    """
    Auto-detect user location via IP geolocation using ipapi.co.
    Falls back to New Delhi if detection fails.
    """
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get("https://ipapi.co/json/")
            resp.raise_for_status()
            data = resp.json()

        # ipapi.co returns an error field when rate-limited
        if data.get("error"):
            raise ValueError(data.get("reason", "ipapi error"))

        return GeoLocation(
            city=data.get("city", "New Delhi"),
            country=data.get("country_name", "India"),
            lat=float(data.get("latitude", 28.6139)),
            lon=float(data.get("longitude", 77.2090)),
            region=data.get("region", ""),
        )
    except Exception:
        # Safe fallback
        return GeoLocation(
            city="New Delhi",
            country="India",
            lat=28.6139,
            lon=77.2090,
            region="Delhi",
        )


async def geocode_city(city_name: str) -> GeoLocation:
    """
    Convert a city name to lat/lon using OpenWeatherMap Geocoding API.
    Raises ValueError if city not found.
    """
    api_key = os.getenv("OPENWEATHER_API_KEY", "")
    if not api_key:
        raise RuntimeError("OPENWEATHER_API_KEY not set in backend/.env")

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(
            "http://api.openweathermap.org/geo/1.0/direct",
            params={"q": city_name, "limit": 1, "appid": api_key},
        )
        resp.raise_for_status()
        results = resp.json()

    if not results:
        raise ValueError(f"City '{city_name}' not found.")

    r = results[0]
    return GeoLocation(
        city=r.get("name", city_name),
        country=r.get("country", ""),
        lat=float(r["lat"]),
        lon=float(r["lon"]),
        region=r.get("state", ""),
    )


async def reverse_geocode(lat: float, lon: float) -> GeoLocation:
    """
    Convert lat/lon to a city name using OpenWeatherMap reverse geocoding.
    """
    api_key = os.getenv("OPENWEATHER_API_KEY", "")
    if not api_key:
        raise RuntimeError("OPENWEATHER_API_KEY not set in backend/.env")

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(
            "http://api.openweathermap.org/geo/1.0/reverse",
            params={"lat": lat, "lon": lon, "limit": 1, "appid": api_key},
        )
        resp.raise_for_status()
        results = resp.json()

    if not results:
        return GeoLocation(city="Unknown", country="", lat=lat, lon=lon)

    r = results[0]
    return GeoLocation(
        city=r.get("name", "Unknown"),
        country=r.get("country", ""),
        lat=lat,
        lon=lon,
        region=r.get("state", ""),
    )