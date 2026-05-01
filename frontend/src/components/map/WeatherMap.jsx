import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import useAppStore from '../../store/useAppStore'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function FlyTo({ lat, lon }) {
  const map = useMap()
  const ref = useRef({ lat:null, lon:null })
  useEffect(() => {
    if (lat !== ref.current.lat || lon !== ref.current.lon) {
      ref.current = { lat, lon }
      map.flyTo([lat, lon], 9, { duration: 1.1 })
    }
  }, [lat, lon, map])
  return null
}

const LAYERS = [
  { id:'precipitation', label:'Rain'   },
  { id:'temp',          label:'Temp'   },
  { id:'clouds',        label:'Clouds' },
  { id:'wind',          label:'Wind'   },
]

export default function WeatherMap({ location, weather }) {
  const { mapLayer, setMapLayer } = useAppStore()
  if (!location) return null

  const { lat, lon, city, country } = location
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || ''
  const tileUrl = apiKey
    ? `https://tile.openweathermap.org/map/${mapLayer}_new/{z}/{x}/{y}.png?appid=${apiKey}`
    : null

  return (
    <div className="card afu" style={{ padding:'24px' }}>
      <div style={{
        display:'flex', justifyContent:'space-between',
        alignItems:'center', marginBottom:'14px',
        flexWrap:'wrap', gap:'8px',
      }}>
        <span className="label">Weather map · {city}</span>

        {apiKey && (
          <div style={{
            display:'flex', gap:'2px',
            background:'var(--bg-card)',
            padding:'2px', borderRadius:'var(--r-sm)',
            border:'1px solid var(--border)',
          }}>
            {LAYERS.map(l => {
              const active = mapLayer === l.id
              return (
                <button key={l.id} onClick={() => setMapLayer(l.id)}
                  style={{
                    padding:'4px 10px', borderRadius:'5px', border:'none',
                    background: active ? 'var(--txt)' : 'transparent',
                    color:      active ? 'var(--bg)' : 'var(--txt-3)',
                    fontSize:'11px', fontFamily:'var(--font-mono)',
                    fontWeight: active ? 500 : 400,
                    cursor:'pointer', transition:'all .15s',
                  }}>
                  {l.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <MapContainer center={[lat, lon]} zoom={9}
        style={{ height:'340px', width:'100%', borderRadius:'var(--r-md)' }}
        scrollWheelZoom>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {tileUrl && <TileLayer url={tileUrl} opacity={0.5} />}
        <Marker position={[lat, lon]}>
          <Popup>
            <strong style={{ fontFamily:'var(--font-sans)', fontSize:'13px' }}>
              {city}, {country}
            </strong>
            {weather && (
              <div style={{ fontFamily:'var(--font-sans)', fontSize:'12px', marginTop:'2px', color:'var(--txt-2)' }}>
                {Math.round(weather.temp)}°C · {weather.condition.description}
              </div>
            )}
          </Popup>
        </Marker>
        <FlyTo lat={lat} lon={lon} />
      </MapContainer>

      <div className="mono" style={{
        display:'flex', gap:'16px', marginTop:'10px',
        fontSize:'10px', color:'var(--txt-3)', flexWrap:'wrap',
      }}>
        <span>{lat.toFixed(4)}°, {lon.toFixed(4)}°</span>
        {weather && <span>{Math.round(weather.temp)}°C · {weather.condition.description}</span>}
        {!apiKey && <span style={{ color:'var(--rose)' }}>Add OWM key to frontend/.env for weather layers</span>}
      </div>
    </div>
  )
}