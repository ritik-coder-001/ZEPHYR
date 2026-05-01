import { useState } from 'react'
import useAppStore from '../store/useAppStore'
import { useExtendedForecast } from '../hooks/useForecast'
import { useWeather } from '../hooks/useWeather'
import MonthlyChart from '../components/forecast/MonthlyChart'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErrorCard from '../components/ui/ErrorCard'
import ExportButton from '../components/ui/ExportButton'

const OPTS = [1, 2, 3, 6, 9, 12]

function ConfidencePill({ value }) {
  const pct   = Math.round(value * 100)
  const color = pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--rose)'
  const bg    = pct >= 70 ? 'var(--green-bg)' : pct >= 50 ? 'var(--amber-bg)' : 'var(--rose-bg)'
  return (
    <span className="mono" style={{ padding:'3px 8px', borderRadius:'var(--r-xs)', background:bg, color, fontSize:'11px', fontWeight:500 }}>
      {pct}%
    </span>
  )
}

export default function ExtendedForecast() {
  const location = useAppStore((s) => s.location)
  const [months, setMonths] = useState(3)
  const { data:weather } = useWeather(location)
  const { data:ext, isLoading, error, refetch } = useExtendedForecast(
    location, months, weather?.temp ?? 25, weather?.humidity ?? 60
  )

  if (!location) return <LoadingSpinner message="Go to Dashboard first" />

  return (
    <main style={{ maxWidth:'1100px', margin:'0 auto', padding:'28px 24px 64px', display:'flex', flexDirection:'column', gap:'16px', position:'relative', zIndex:1 }}>

      {/* Header card */}
      <div className="card afu" style={{ padding:'28px' }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:'20px', marginBottom:'20px' }}>
          <div>
            <span className="label" style={{ display:'block', marginBottom:'8px' }}>AI Climate Forecast</span>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:'36px', fontWeight:600, lineHeight:1, color:'var(--txt)', letterSpacing:'-.01em', marginBottom:'8px' }}>
              Long-Range Prediction
            </h1>
            <p style={{ fontSize:'13px', color:'var(--txt-2)', maxWidth:'460px', lineHeight:1.7 }}>
              Statistical climate model for{' '}
              <span style={{ color:'var(--cyan)', fontWeight:500 }}>{location.city}, {location.country}</span>.
              Confidence decreases with forecast distance.
            </p>
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'10px' }}>
            {weather && (
              <div style={{ padding:'14px 20px', border:'1px solid var(--border-cyan)', borderRadius:'var(--r-md)', background:'var(--cyan-bg)', textAlign:'right' }}>
                <span className="label" style={{ display:'block', marginBottom:'6px' }}>Current</span>
                <div style={{ fontFamily:'var(--font-display)', fontSize:'32px', lineHeight:1, color:'var(--cyan)' }}>
                  {Math.round(weather.temp)}°C
                </div>
                <div style={{ fontSize:'11px', color:'var(--txt-3)', marginTop:'2px', textTransform:'capitalize' }}>
                  {weather.condition.description}
                </div>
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

        {/* Month selector */}
        <div style={{ display:'flex', alignItems:'center', gap:'6px', flexWrap:'wrap' }}>
          <span className="label" style={{ marginRight:'6px' }}>Forecast range</span>
          {OPTS.map(m => {
            const active = m === months
            return (
              <button key={m} onClick={() => setMonths(m)} style={{
                padding:'5px 14px', borderRadius:'var(--r-xs)',
                border:`1px solid ${active ? 'var(--border-md)' : 'var(--border)'}`,
                background: active ? 'var(--txt)' : 'transparent',
                color:       active ? 'var(--bg)' : 'var(--txt-2)',
                fontFamily:'var(--font-sans)', fontSize:'12px',
                fontWeight: active ? 600 : 400, cursor:'pointer', transition:'all .14s',
              }}>
                {m} {m===1 ? 'month' : 'mo'}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? <LoadingSpinner message="Running climate model" /> :
       error     ? <ErrorCard message="Extended forecast failed." onRetry={refetch} /> :
       ext       ? (
        <>
          {/* All charts */}
          <MonthlyChart data={ext.monthly} modelInfo={ext.model_info} />

          {/* Detail table */}
          <div className="card afu" style={{ padding:'28px', overflowX:'auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <span className="label">Monthly breakdown</span>
            </div>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
              <thead>
                <tr>
                  {['Month','Avg Temp','Min','Max','Rainfall','Confidence'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'8px 14px', borderBottom:'1px solid var(--border-md)', fontFamily:'var(--font-mono)', fontSize:'10px', letterSpacing:'.10em', color:'var(--txt-3)', textTransform:'uppercase', fontWeight:400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ext.monthly.map((m) => (
                  <tr key={m.month}
                    onMouseEnter={e => e.currentTarget.style.background='var(--bg-card)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--cyan)', fontWeight:500 }}>{m.month}</td>
                    <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt)', fontWeight:500 }}>{m.temp_avg.toFixed(1)}°C</td>
                    <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.temp_min.toFixed(1)}°C</td>
                    <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.temp_max.toFixed(1)}°C</td>
                    <td className="mono" style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', color:'var(--txt-2)' }}>{m.rainfall_mm.toFixed(1)} mm</td>
                    <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}><ConfidencePill value={m.confidence}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
       ) : null}
    </main>
  )
}