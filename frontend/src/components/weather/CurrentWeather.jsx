import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

const WIND_DIRS = ['N','NE','E','SE','S','SW','W','NW']
const windDir   = (deg) => WIND_DIRS[Math.round(deg / 45) % 8]

function StatCard({ label, value, unit, accent }) {
  return (
    <div style={{
      padding: '16px 14px',
      background: accent ? 'var(--cyan-bg)' : 'var(--bg-card)',
      border: `1px solid ${accent ? 'var(--border-cyan)' : 'var(--border)'}`,
      borderRadius: 'var(--r-md)',
      flex: 1, minWidth: '88px',
      transition: 'background var(--t)',
    }}>
      <div className="label" style={{ marginBottom:'8px' }}>{label}</div>
      <div style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '26px', lineHeight: 1,
        color: accent ? 'var(--cyan)' : 'var(--txt)',
      }}>
        {value}
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '12px', fontWeight: 400,
          color: 'var(--txt-3)', marginLeft: '2px',
        }}>{unit}</span>
      </div>
    </div>
  )
}

export default function CurrentWeather({ data }) {
  if (!data) return null

  const sunriseLocal = dayjs.utc(data.sunrise * 1000).utcOffset(data.timezone / 60)
  const sunsetLocal  = dayjs.utc(data.sunset  * 1000).utcOffset(data.timezone / 60)
  const iconUrl = `https://openweathermap.org/img/wn/${data.condition.icon}@4x.png`

  return (
    <div className="card afu" style={{ padding:'32px', overflow:'hidden', position:'relative' }}>

      {/* Subtle top-right accent line */}
      <div style={{
        position:'absolute', top:0, right:0,
        width:'200px', height:'2px',
        background:`linear-gradient(90deg, transparent, var(--cyan))`,
      }}/>

      <div style={{ display:'flex', flexWrap:'wrap', gap:'32px', alignItems:'flex-start' }}>

        {/* Temperature */}
        <div style={{ minWidth:'200px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'7px', marginBottom:'14px' }}>
            <span className="live"/>
            <span className="mono" style={{ fontSize:'11px', color:'var(--txt-3)' }}>
              LIVE · {dayjs().format('ddd D MMM, HH:mm')}
            </span>
          </div>

          <div style={{ display:'flex', alignItems:'center' }}>
            <img src={iconUrl} alt={data.condition.description}
              style={{ width:'88px', height:'88px', marginLeft:'-12px', opacity:.92 }} />
            <div>
              <div style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '80px', lineHeight: 1,
                color: 'var(--txt)', letterSpacing:'-0.03em',
              }}>
                {Math.round(data.temp)}<span style={{ fontSize:'36px', color:'var(--txt-3)' }}>°</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop:'4px' }}>
            <div style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '17px', color: 'var(--txt)',
              textTransform: 'capitalize', marginBottom:'3px',
            }}>
              {data.condition.description}
            </div>
            <div className="mono" style={{ fontSize:'11px', color:'var(--txt-3)' }}>
              Feels {Math.round(data.feels_like)}° · H:{Math.round(data.temp_max)}° L:{Math.round(data.temp_min)}°
            </div>
          </div>

          <div style={{
            display:'inline-flex', alignItems:'center', gap:'5px',
            marginTop:'14px', padding:'5px 12px',
            background:'var(--bg-card)',
            border:'1px solid var(--border)',
            borderRadius:'var(--r-sm)',
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
              stroke="var(--txt-3)" strokeWidth="2.5" strokeLinecap="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span style={{ fontSize:'12px', color:'var(--txt-2)' }}>
              {data.city}{data.country ? `, ${data.country}` : ''}
            </span>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display:'flex', flexWrap:'wrap', gap:'8px', flex:1, minWidth:'280px' }}>
          <StatCard label="Humidity"               value={data.humidity}                       unit="%" />
          <StatCard label={`Wind ${windDir(data.wind_deg)}`} value={data.wind_speed.toFixed(1)} unit="m/s" />
          <StatCard label="Pressure"               value={data.pressure}                       unit="hPa" />
          <StatCard label="UV Index"               value={data.uv_index.toFixed(1)}            unit="" accent={data.uv_index >= 6} />
          <StatCard label="Visibility"             value={(data.visibility/1000).toFixed(1)}   unit="km" />
          <StatCard label="Cloud Cover"            value={data.clouds}                         unit="%" />
          <StatCard label="Sunrise"                value={sunriseLocal.format('HH:mm')}        unit="" />
          <StatCard label="Sunset"                 value={sunsetLocal.format('HH:mm')}         unit="" />
        </div>
      </div>
    </div>
  )
}