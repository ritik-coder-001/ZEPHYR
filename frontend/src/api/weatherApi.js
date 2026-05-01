import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export const detectLocation   = () => api.get('/weather/detect-location').then(r => r.data)
export const searchCity       = (q) => api.get('/weather/search-city', { params:{q} }).then(r => r.data)
export const reverseGeocode   = (lat, lon) => api.get('/weather/reverse-geocode', { params:{lat,lon} }).then(r => r.data)
export const getCurrentWeather = (lat, lon, city, country) =>
  api.get('/weather/current', { params:{lat,lon,city,country} }).then(r => r.data)
export const getStandardForecast = (lat, lon, city) =>
  api.get('/forecast/standard', { params:{lat,lon,city} }).then(r => r.data)
export const getExtendedForecast = (lat, lon, city, months, currentTemp, currentHumidity) =>
  api.get('/forecast/extended', { params:{lat,lon,city,months,current_temp:currentTemp,current_humidity:currentHumidity} }).then(r => r.data)

// AQI — calls OWM Air Pollution API directly from frontend (no backend proxy needed)
export const getCurrentAQI = async (lat, lon) => {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY || ''
  if (!key) throw new Error('No API key')
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${key}`
  const resp = await fetch(url)
  const data = await resp.json()
  const item = data.list?.[0]
  return {
    aqi:        item?.main?.aqi || 1,
    components: item?.components || {},
  }
}