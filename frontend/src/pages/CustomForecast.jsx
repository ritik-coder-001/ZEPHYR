import { useState } from 'react'
import useAppStore from '../store/useAppStore'
import { useWeather } from '../hooks/useWeather'
import { useExtendedForecast } from '../hooks/useForecast'
import { searchCity } from '../api/weatherApi'
import MonthlyChart from '../components/forecast/MonthlyChart'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErrorCard from '../components/ui/ErrorCard'
import ExportButton from '../components/ui/ExportButton'
import toast from 'react-hot-toast'

/* Get months between two dates */
function monthsBetween(start, end) {
  const s = new Date(start)
  const e = new Date(end)
  return Math.max(1, Math.min(12,
    (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1
  ))
}

/* ISO month string for today */
const todayMonth = () => new Date().toISOString().slice(0, 7)
/* ISO month string N months from today */
const futureMonth = (n) => {
  const d = new Date()
  d.setMonth(d.getMonth() + n)
  return d.toISOString().slice(0, 7)
}

export default function CustomForecast() {
  const storeLocation = useAppStore((s) => s.location)

  const [cityQuery,   setCityQuery]   = useState('')
  const [customLoc,   setCustomLoc]   = useState(null)
  const [searching,   setSearching]   = useState(false)
  const [startMonth,  setStartMonth]  = useState(todayMonth())
  const [endMonth,    setEndMonth]    = useState(futureMonth(3))

  const location = customLoc || storeLocation
  const months   = monthsBetween(startMonth, endMonth)

  const { data:weather }                              = useWeather(location)
  const { data:ext, isLoading, error, refetch }       = useExtendedForecast(
    location, months, weather?.temp ?? 25, weather?.humidity ?? 60
  )

  const handleCitySearch = async (e) => {
    e.preventDefault()
    const q = cityQuery.trim()
    if (!q) return
    setSearching(true)
    try {
      const loc = await searchCity(q)
      setCustomLoc(loc)
      setCityQuery('')
      toast.success(`${loc.city}, ${loc.country}`)
    } catch {
      toast.error('City not found.')
    } finally { setSearching(false) }
  }

  return (
    <main style={{ maxWidth:'1100px', margin:'0 auto', padding:'28px 24px 64px', display:'flex', flexDirection:'column', gap:'16px', position:'relative', zIndex:1 }}>

      {/* Controls */}
      <div className="card afu" style={{ padding:'28px' }}>
        <span className="label" style={{ display:'block', marginBottom:'8px' }}>Custom Date Range Forecast</span>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:'32px', fontWeight:600, lineHeight:1, color:'var(--txt)', marginBottom:'8px' }}>
          Predict Any Range
        </h1>
        <p style={{ fontSize:'13px', color:'var(--txt-2)', marginBottom:'24px', lineHeight:1.7 }}>
          Pick a location and date range to generate a custom AI climate prediction. Up to 12 months ahead.
        </p>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'16px' }}>

          {/* City search */}
          <div>
            <div className="label" style={{ marginBottom:'8px' }}>Location</div>
            <form onSubmit={handleCitySearch} style={{ display:'flex', gap:'6px' }}>
              <input
                type="text" value={cityQuery}
                onChange={e => setCityQuery(e.target.value)}
                placeholder={location?.city || 'Enter city…'}
                style={{
                  flex:1, padding:'8px 12px',
                  background:'var(--bg-input)',
                  border:'1px solid var(--border)',
                  borderRadius:'var(--r-sm)',
                  color:'var(--txt)',
                  fontFamily:'var(--font-sans)', fontSize:'13px',
                  outline:'none', transition:'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor='var(--border-md)'}
                onBlur={e  => e.target.style.borderColor='var(--border)'}
              />
              <button type="submit" disabled={searching} style={{
                padding:'8px 14px',
                background:'var(--txt)', color:'var(--bg)',
                border:'none', borderRadius:'var(--r-sm)',
                fontFamily:'var(--font-sans)', fontSize:'12px', fontWeight:500,
                cursor: searching ? 'not-allowed' : 'pointer',
                opacity: searching ? 0.6 : 1,
                display:'flex', alignItems:'center', gap:'5px',
              }}>
                {searching ? (
                  <div style={{ width:'11px', height:'11px', border:'1.5px solid rgba(255,255,255,.3)', borderTopColor:'var(--bg)', borderRadius:'50%', animation:'spin .7s linear infinite' }}/>
                ) : (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                )}
                Search
              </button>
            </form>
            {location && (
              <div className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginTop:'6px' }}>
                Using: {location.city}, {location.country}
              </div>
            )}
          </div>

          {/* Start month */}
          <div>
            <div className="label" style={{ marginBottom:'8px' }}>Start Month</div>
            <input type="month" value={startMonth}
              min={todayMonth()}
              max={futureMonth(11)}
              onChange={e => setStartMonth(e.target.value)}
              style={{
                width:'100%', padding:'8px 12px',
                background:'var(--bg-input)',
                border:'1px solid var(--border)',
                borderRadius:'var(--r-sm)',
                color:'var(--txt)',
                fontFamily:'var(--font-mono)', fontSize:'13px',
                outline:'none', cursor:'pointer',
              }}
            />
          </div>

          {/* End month */}
          <div>
            <div className="label" style={{ marginBottom:'8px' }}>End Month</div>
            <input type="month" value={endMonth}
              min={startMonth}
              max={futureMonth(12)}
              onChange={e => setEndMonth(e.target.value)}
              style={{
                width:'100%', padding:'8px 12px',
                background:'var(--bg-input)',
                border:'1px solid var(--border)',
                borderRadius:'var(--r-sm)',
                color:'var(--txt)',
                fontFamily:'var(--font-mono)', fontSize:'13px',
                outline:'none', cursor:'pointer',
              }}
            />
          </div>
        </div>

        {/* Summary row */}
        <div style={{ marginTop:'16px', display:'flex', alignItems:'center', gap:'16px', flexWrap:'wrap' }}>
          <div style={{ padding:'8px 16px', background:'var(--cyan-bg)', border:'1px solid var(--border-cyan)', borderRadius:'var(--r-sm)' }}>
            <span className="mono" style={{ fontSize:'11px', color:'var(--cyan)' }}>
              {months} month{months!==1?'s':''} · {startMonth} → {endMonth}
            </span>
          </div>
          {location && (
            <div style={{ padding:'8px 16px', background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--r-sm)' }}>
              <span className="mono" style={{ fontSize:'11px', color:'var(--txt-2)' }}>
                {location.lat?.toFixed(4)}°, {location.lon?.toFixed(4)}°
              </span>
            </div>
          )}
          {ext && (
            <ExportButton
              mode="extended"
              location={location}
              extended={ext}
              months={months}
              modelInfo={ext.model_info}
            />
          )}
        </div>
      </div>

      {!location ? (
        <div className="card" style={{ padding:'40px', textAlign:'center' }}>
          <div className="label" style={{ marginBottom:'8px' }}>No location set</div>
          <p style={{ fontSize:'13px', color:'var(--txt-2)' }}>
            Search a city above or go to Dashboard first to auto-detect your location.
          </p>
        </div>
      ) : isLoading ? (
        <LoadingSpinner message="Running climate model" />
      ) : error ? (
        <ErrorCard message="Custom forecast failed. Check backend is running." onRetry={refetch} />
      ) : ext ? (
        <>
          <MonthlyChart data={ext.monthly} modelInfo={ext.model_info} />

          {/* Table */}
          <div className="card afu" style={{ padding:'28px', overflowX:'auto' }}>
            <span className="label" style={{ display:'block', marginBottom:'16px' }}>
              Monthly breakdown · {location.city} · {startMonth} to {endMonth}
            </span>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
              <thead>
                <tr>
                  {['Month','Avg Temp','Min','Max','Rainfall','Confidence'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'8px 14px', borderBottom:'1px solid var(--border-md)', fontFamily:'var(--font-mono)', fontSize:'10px', letterSpacing:'.10em', color:'var(--txt-3)', textTransform:'uppercase', fontWeight:400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ext.monthly.map(m => {
                  const pct   = Math.round(m.confidence*100)
                  const color = pct>=70?'var(--green)':pct>=50?'var(--amber)':'var(--rose)'
                  const bg    = pct>=70?'var(--green-bg)':pct>=50?'var(--amber-bg)':'var(--rose-bg)'
                  return (
                    <tr key={m.month}
                      onMouseEnter={e => e.currentTarget.style.background='var(--bg-card)'}
                      onMouseLeave={e => e.currentTarget.style.background='transparent'}
                    >
                      <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--cyan)', fontWeight:500 }}>{m.month}</td>
                      <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt)', fontWeight:500 }}>{m.temp_avg.toFixed(1)}°C</td>
                      <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.temp_min.toFixed(1)}°C</td>
                      <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.temp_max.toFixed(1)}°C</td>
                      <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.rainfall_mm.toFixed(1)} mm</td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                        <span className="mono" style={{ padding:'3px 8px', borderRadius:'var(--r-xs)', background:bg, color, fontSize:'11px', fontWeight:500 }}>{pct}%</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </main>
  )
}