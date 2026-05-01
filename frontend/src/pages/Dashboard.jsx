import { useEffect, useCallback } from 'react'
import useAppStore from '../store/useAppStore'
import { useGeolocation } from '../hooks/useGeolocation'
import { useWeather } from '../hooks/useWeather'
import { useStandardForecast } from '../hooks/useForecast'
import { reverseGeocode, detectLocation } from '../api/weatherApi'
import CurrentWeather from '../components/weather/CurrentWeather'
import HourlyForecast from '../components/forecast/HourlyForecast'
import DailyForecast from '../components/forecast/DailyForecast'
import WeatherMap from '../components/map/WeatherMap'
import AirQuality from '../components/weather/AirQuality'
import Astronomy from '../components/weather/Astronomy'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErrorCard from '../components/ui/ErrorCard'
import ExportButton from '../components/ui/ExportButton'
import { t } from '../i18n/translations'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { location, setLocation, locationDetected, setLocationDetected, lang } = useAppStore()
  const { coords, error:geoError, loading:geoLoading } = useGeolocation()

  const fallbackToIP = useCallback(async () => {
    try {
      const loc = await detectLocation()
      setLocation(loc)
      toast.success(`${loc.city}, ${loc.country}`)
    } catch {
      toast.error('Could not detect location. Search above.')
    } finally { setLocationDetected(true) }
  }, [setLocation, setLocationDetected])

  useEffect(() => {
    if (locationDetected || geoLoading) return
    if (coords) {
      reverseGeocode(coords.lat, coords.lon)
        .then(loc => { setLocation({...loc, lat:coords.lat, lon:coords.lon}); setLocationDetected(true) })
        .catch(() => fallbackToIP())
    } else if (geoError) { fallbackToIP() }
  }, [coords, geoError, geoLoading, locationDetected, fallbackToIP, setLocation, setLocationDetected])

  const { data:weather,  isLoading:wLoad, error:wErr, refetch:wRetry } = useWeather(location)
  const { data:forecast, isLoading:fLoad } = useStandardForecast(location)

  // Make data available globally for chatbot
  useEffect(() => {
    if (weather)  window.__ZEPHYR_WEATHER__  = weather
    if (forecast) window.__ZEPHYR_FORECAST__ = forecast
  }, [weather, forecast])

  if (!locationDetected || (!location && geoLoading)) return <LoadingSpinner message={t(lang,'liveData')} />
  if (!location) return <div style={{ padding:'40px' }}><ErrorCard message="Location not found. Search a city above." /></div>
  if (wLoad)     return <LoadingSpinner message={t(lang,'liveConditions')} />
  if (wErr)      return <div style={{ padding:'40px' }}><ErrorCard message="Backend error. Check your API key in backend/.env and restart the server." onRetry={wRetry} /></div>

  return (
    <main style={{
      maxWidth:'1280px', margin:'0 auto',
      padding:'24px 24px 80px',
      display:'flex', flexDirection:'column', gap:'14px',
      position:'relative', zIndex:1,
    }}>
      {/* Export row */}
      {weather && forecast && (
        <div style={{ display:'flex', justifyContent:'flex-end' }}>
          <ExportButton mode="dashboard" location={location} weather={weather} forecast={forecast} />
        </div>
      )}

      <CurrentWeather data={weather} />

      {/* AQI + Astronomy in a grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:'14px' }}>
        <AirQuality location={location} />
        <Astronomy location={location} timezone={weather?.timezone} />
      </div>

      {fLoad ? <LoadingSpinner message="Loading forecast" /> : forecast && (
        <>
          <HourlyForecast hourly={forecast.hourly} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:'14px' }}>
            <DailyForecast daily={forecast.daily} />
            <WeatherMap location={location} weather={weather} />
          </div>
        </>
      )}

      <div style={{ textAlign:'center', paddingTop:'6px' }}>
        <span className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>
          ZEPHYR · {t(lang,'refreshesEvery')} · {new Date().toLocaleTimeString()}
        </span>
      </div>
    </main>
  )
}