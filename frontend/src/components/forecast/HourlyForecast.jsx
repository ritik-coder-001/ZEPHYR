import dayjs from 'dayjs'

export default function HourlyForecast({ hourly }) {
  if (!hourly?.length) return null

  return (
    <div className="card afu" style={{ padding:'24px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
        <span className="label">Hourly — next 5 days</span>
        <span className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>3-hour intervals</span>
      </div>

      <div style={{ display:'flex', gap:'6px', overflowX:'auto', paddingBottom:'4px' }}>
        {hourly.map((h, i) => {
          const isNow = i === 0
          return (
            <div key={h.timestamp} style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:'5px',
              minWidth:'68px', padding:'12px 6px',
              background: isNow ? 'var(--cyan-bg)' : 'transparent',
              border: `1px solid ${isNow ? 'var(--border-cyan)' : 'var(--border)'}`,
              borderRadius: 'var(--r-md)',
              flexShrink: 0,
              transition: 'background .15s',
              cursor: 'default',
            }}
              onMouseEnter={e => { if(!isNow) e.currentTarget.style.background='var(--bg-card)' }}
              onMouseLeave={e => { if(!isNow) e.currentTarget.style.background='transparent' }}
            >
              <span className="mono" style={{
                fontSize: '10px',
                color: isNow ? 'var(--cyan)' : 'var(--txt-3)',
                fontWeight: isNow ? 500 : 400,
              }}>
                {isNow ? 'NOW' : dayjs.unix(h.timestamp).format('HH:mm')}
              </span>
              <img src={`https://openweathermap.org/img/wn/${h.condition.icon}.png`}
                alt={h.condition.main} style={{ width:'32px', height:'32px' }} />
              <span style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '18px', lineHeight: 1,
                color: 'var(--txt)',
              }}>
                {Math.round(h.temp)}°
              </span>
              {h.pop > 0.1 && (
                <span className="mono" style={{ fontSize:'10px', color:'var(--cyan)' }}>
                  {Math.round(h.pop * 100)}%
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}