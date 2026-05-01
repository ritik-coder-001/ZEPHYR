import { useQuery } from '@tanstack/react-query'
import { getCurrentWeather } from '../api/weatherApi'

/**
 * Fetches current weather for the given location.
 * Auto-refetches every 10 minutes.
 */
export function useWeather(location) {
  return useQuery({
    queryKey: ['weather', location?.lat, location?.lon],
    queryFn: () =>
      getCurrentWeather(
        location.lat,
        location.lon,
        location.city,
        location.country
      ),
    enabled: !!location && !!location.lat && !!location.lon,
    staleTime: 5 * 60 * 1000,       // data is fresh for 5 min
    refetchInterval: 10 * 60 * 1000, // background refetch every 10 min
    retry: 2,
  })
}