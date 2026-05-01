import { useQuery } from '@tanstack/react-query'
import { getCurrentAQI } from '../../api/weatherApi'
import { t } from '../../i18n/translations'
import useAppStore from '../../store/useAppStore'

const AQI_LEVELS = [
  { max:1, label:'aqiGood',     color:'#10B981', bg:'rgba(16,185,129,.1)',  desc:'Air quality is satisfactory.' },
  { max:2, label:'aqiFair',     color:'#84CC16', bg:'rgba(132,204,22,.1)',  desc:'Acceptable quality, minor risk.' },
  { max:3, label:'aqiModerate', color:'#F59E0B', bg:'rgba(245,158,11,.1)', desc:'Sensitive groups may be affected.' },
  { max:4, label:'aqiPoor',     color:'#F97316', bg:'rgba(249,115,22,.1)', desc:'Unhealthy for sensitive groups.' },
  { max:5, label:'aqiVeryPoor', color:'#EF4444', bg:'rgba(239,68,68,.1)',  desc:'Health alert — limit outdoor exposure.' },
]

function getAQILevel(aqi) {
  return AQI_LEVELS.find(l => aqi <= l.max) || AQI_LEVELS[4]
}

const POLLUTANTS = [
  { key:'pm2_5',  label:'PM₂.₅', unit:'μg/m³' },
  { key:'pm10',   label:'PM₁₀',  unit:'μg/m³' },
  { key:'no2',    label:'NO₂',   unit:'μg/m³' },
  { key:'o3',     label:'O₃',    unit:'μg/m³' },
  { key:'co',     label:'CO',    unit:'μg/m³' },
  { key:'so2',    label:'SO₂',   unit:'μg/m³' },
]

export default function AirQuality({ location }) {
  const lang = useAppStore(s => s.lang)

  const { data, isLoading, error } = useQuery({
    queryKey: ['aqi', location?.lat, location?.lon],
    queryFn: () => getCurrentAQI(location.lat, location.lon),
    enabled: !!location,
    staleTime: 15 * 60 * 1000,
  })

  if (isLoading) return (
    <div className="card" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'12px' }}>{t(lang,'airQuality')}</span>
      <div style={{ display:'flex', gap:'8px' }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ height:'60px', flex:1, background:'var(--border)', borderRadius:'var(--r-sm)', opacity:.4 }}/>
        ))}
      </div>
    </div>
  )

  if (error || !data) return null

  const level  = getAQILevel(data.aqi)
  const pct    = ((data.aqi - 1) / 4) * 100

  return (
    <div className="card afu" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'16px' }}>{t(lang,'airQuality')}</span>

      <div style={{ display:'flex', alignItems:'flex-start', gap:'20px', flexWrap:'wrap' }}>
        {/* AQI gauge */}
        <div style={{
          padding:'18px 20px',
          background: level.bg,
          border:`1px solid ${level.color}44`,
          borderRadius:'var(--r-md)',
          minWidth:'130px', textAlign:'center',
        }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'48px', lineHeight:1, color:level.color, fontWeight:600 }}>
            {data.aqi}
          </div>
          <div className="mono" style={{ fontSize:'10px', color:level.color, marginTop:'4px', letterSpacing:'.10em' }}>
            {t(lang, level.label).toUpperCase()}
          </div>
          <div style={{ fontSize:'11px', color:'var(--txt-3)', marginTop:'6px', lineHeight:1.4 }}>
            {level.desc}
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ flex:1, minWidth:'200px' }}>
          <div style={{ marginBottom:'10px' }}>
            <div style={{ height:'6px', background:'var(--border)', borderRadius:'3px', overflow:'hidden' }}>
              <div style={{
                height:'100%', width:`${pct}%`,
                background:`linear-gradient(90deg, #10B981, #F59E0B, #EF4444)`,
                borderRadius:'3px', transition:'width .6s var(--ease)',
              }}/>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'4px' }}>
              <span className="mono" style={{ fontSize:'9px', color:'#10B981' }}>Good</span>
              <span className="mono" style={{ fontSize:'9px', color:'#EF4444' }}>Very Poor</span>
            </div>
          </div>

          {/* Pollutants */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'6px', marginTop:'12px' }}>
            {POLLUTANTS.map(p => (
              data.components?.[p.key] !== undefined && (
                <div key={p.key} style={{
                  padding:'8px 10px',
                  background:'var(--bg-card)',
                  border:'1px solid var(--border)',
                  borderRadius:'var(--r-xs)',
                }}>
                  <div className="label" style={{ marginBottom:'2px', fontSize:'9px' }}>{p.label}</div>
                  <div className="mono" style={{ fontSize:'12px', color:'var(--txt)', fontWeight:500 }}>
                    {data.components[p.key].toFixed(1)}
                    <span style={{ fontSize:'9px', color:'var(--txt-3)', marginLeft:'2px' }}>{p.unit}</span>
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}