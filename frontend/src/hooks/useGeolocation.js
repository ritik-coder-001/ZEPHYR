import { useState, useEffect } from 'react'

/**
 * Attempts to get the browser's GPS coordinates.
 * Returns { coords: {lat, lon} | null, error: string | null, loading: bool }
 */
export function useGeolocation() {
  const [coords, setCoords]   = useState(null)
  const [error, setError]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.')
      setLoading(false)
      return
    }

    const id = navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        setLoading(false)
      },
      (err) => {
        // User denied or unavailable — fallback handled in Dashboard
        setError(err.message)
        setLoading(false)
      },
      { timeout: 8000, maximumAge: 120000, enableHighAccuracy: false }
    )

    // getCurrentPosition returns void, not an ID — no cleanup needed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { coords, error, loading }
}