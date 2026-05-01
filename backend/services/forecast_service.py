"""
Extended forecast service using a latitude-based seasonal climate model.
Uses numpy for reproducible seeded predictions.
"""

import numpy as np
import datetime
from typing import List
from backend.models.schemas import MonthlyPoint


def _base_temp_for_lat(abs_lat: float) -> float:
    """Return approximate mean annual temperature for a latitude band."""
    if abs_lat < 10:
        return 28.0   # Equatorial
    elif abs_lat < 23:
        return 25.0   # Tropical
    elif abs_lat < 35:
        return 18.0   # Subtropical
    elif abs_lat < 50:
        return 11.0   # Temperate
    elif abs_lat < 65:
        return 2.0    # Subarctic
    else:
        return -8.0   # Arctic


def _seasonal_amplitude(abs_lat: float) -> float:
    """Larger seasonal swings at higher latitudes."""
    return min(abs_lat * 0.38, 18.0)


async def generate_extended_forecast(
    lat: float,
    lon: float,
    months: int,
    current_temp: float,
    current_humidity: int,
) -> List[MonthlyPoint]:
    """
    Generate monthly climate predictions.

    Algorithm:
    1. Derive climate baseline from latitude zone.
    2. Apply sinusoidal seasonal variation (phase-shifted per hemisphere).
    3. Anchor month-0 to the observed current temperature.
    4. Model rainfall from latitude band and calendar month.
    5. Assign declining confidence with forecast horizon.
    6. Use a seeded RNG so the same inputs always return the same output.
    """
    months = max(1, min(months, 12))

    hemisphere = 1 if lat >= 0 else -1
    abs_lat = abs(lat)
    base_temp = _base_temp_for_lat(abs_lat)
    amp = _seasonal_amplitude(abs_lat)

    # Seed RNG from lat/lon so results are deterministic for a location
    seed = int(abs(lat * 1000) + abs(lon * 1000)) % (2**31)
    rng = np.random.default_rng(seed)

    now = datetime.datetime.utcnow()
    results: List[MonthlyPoint] = []

    for i in range(months):
        future = now + datetime.timedelta(days=30 * i)
        month_num = future.month

        # Seasonal offset: peak in July (NH) or January (SH)
        phase = (month_num - 7) * hemisphere * (2 * np.pi / 12)
        seasonal_offset = amp * np.sin(phase)

        # Small deterministic noise per month
        noise = float(rng.normal(0, 0.6))

        temp_avg = base_temp + seasonal_offset + noise
        temp_min = temp_avg - (amp * 0.35 + 2.5)
        temp_max = temp_avg + (amp * 0.35 + 3.5)

        # Anchor first month to current real temperature (60/40 blend)
        if i == 0:
            temp_avg = 0.6 * current_temp + 0.4 * temp_avg
            temp_min = temp_avg - 3.5
            temp_max = temp_avg + 4.0

        # Rainfall model
        if abs_lat < 25:
            # Monsoon: heavy Jun-Sep (NH) or Dec-Mar (SH)
            monsoon_months = list(range(6, 10)) if hemisphere == 1 else [12, 1, 2, 3]
            if month_num in monsoon_months:
                rainfall = float(rng.normal(180, 45))
            else:
                rainfall = float(rng.normal(25, 12))
        elif abs_lat < 40:
            rainfall = float(rng.normal(65, 22))
        elif abs_lat < 60:
            rainfall = float(rng.normal(55, 18))
        else:
            rainfall = float(rng.normal(35, 15))

        rainfall = max(0.0, rainfall)

        # Confidence: high near-term, degrades over months
        confidence = round(max(0.30, 0.92 - i * 0.055), 2)

        results.append(
            MonthlyPoint(
                month=future.strftime("%Y-%m"),
                temp_avg=round(float(temp_avg), 1),
                temp_min=round(float(temp_min), 1),
                temp_max=round(float(temp_max), 1),
                rainfall_mm=round(float(rainfall), 1),
                confidence=confidence,
            )
        )

    return results