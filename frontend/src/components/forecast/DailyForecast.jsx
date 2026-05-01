import dayjs from 'dayjs'

export default function DailyForecast({ daily }) {
  if (!daily?.length) return null

  const allMax = Math.max(...daily.map(d => d.temp_max))
  const allMin = Math.min(...daily.map(d => d.temp_min))
  const range  = allMax - allMin || 1

  return (
    <div className="card afu" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'16px' }}>5-day outlook</span>

      <div style={{ display:'flex', flexDirection:'column' }}>
        {daily.map((d, i) => {
          const barLeft  = ((d.temp_min - allMin) / range) * 100
          const barWidth = Math.max(((d.temp_max - d.temp_min) / range) * 100, 5)

          return (
            <div key={d.timestamp} style={{
              display:'grid',
              gridTemplateColumns:'80px 30px 1fr 72px',
              alignItems:'center', gap:'12px',
              padding:'9px 8px',
              borderRadius:'var(--r-sm)',
              background: i === 0 ? 'var(--cyan-bg)' : 'transparent',
              borderBottom: i < daily.length-1 ? '1px solid var(--border)' : 'none',
              transition:'background .12s',
              cursor:'default',
            }}
              onMouseEnter={e => { if(i!==0) e.currentTarget.style.background='var(--bg-card)' }}
              onMouseLeave={e => { if(i!==0) e.currentTarget.style.background='transparent' }}
            >
              <span style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: i===0 ? 600 : 400,
                color: i===0 ? 'var(--cyan)' : 'var(--txt-2)',
              }}>
                {i===0 ? 'Today' : dayjs.unix(d.timestamp).format('ddd D MMM')}
              </span>

              <img src={`https://openweathermap.org/img/wn/${d.condition.icon}.png`}
                alt={d.condition.main} style={{ width:'28px', height:'28px' }} />

              <div style={{ position:'relative', height:'4px', background:'var(--border)', borderRadius:'2px' }}>
                <div style={{
                  position:'absolute', left:`${barLeft}%`, width:`${barWidth}%`,
                  height:'100%', minWidth:'6px',
                  background:`linear-gradient(90deg, var(--cyan), var(--amber))`,
                  borderRadius:'2px',
                }}/>
              </div>

              <div className="mono" style={{
                display:'flex', justifyContent:'flex-end',
                gap:'6px', fontSize:'12px',
              }}>
                <span style={{ color:'var(--txt-3)' }}>{Math.round(d.temp_min)}°</span>
                <span style={{ color:'var(--txt)', fontWeight:500 }}>{Math.round(d.temp_max)}°</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}