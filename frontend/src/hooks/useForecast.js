import { useQuery } from '@tanstack/react-query'
import { getStandardForecast, getExtendedForecast } from '../api/weatherApi'

/** Fetches 5-day standard forecast. */
export function useStandardForecast(location) {
  return useQuery({
    queryKey: ['forecast-standard', location?.lat, location?.lon],
    queryFn: () => getStandardForecast(location.lat, location.lon, location.city),
    enabled: !!location && !!location.lat && !!location.lon,
    staleTime: 15 * 60 * 1000,
    retry: 2,
  })
}

/** Fetches extended multi-month ML forecast. */
export function useExtendedForecast(location, months, currentTemp, currentHumidity) {
  return useQuery({
    queryKey: ['forecast-extended', location?.lat, location?.lon, months],
    queryFn: () =>
      getExtendedForecast(
        location.lat,
        location.lon,
        location.city,
        months,
        currentTemp ?? 25,
        currentHumidity ?? 60
      ),
    enabled: !!location && !!location.lat && months > 0,
    staleTime: 30 * 60 * 1000,
    retry: 2,
  })
}