import { useMemo } from 'react'
import SunCalc from 'suncalc'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { t } from '../../i18n/translations'
import useAppStore from '../../store/useAppStore'
dayjs.extend(utc)

function getMoonPhaseName(phase) {
  if (phase < 0.03 || phase >= 0.97) return { name:'New Moon',        emoji:'🌑' }
  if (phase < 0.22)                  return { name:'Waxing Crescent',  emoji:'🌒' }
  if (phase < 0.28)                  return { name:'First Quarter',    emoji:'🌓' }
  if (phase < 0.47)                  return { name:'Waxing Gibbous',   emoji:'🌔' }
  if (phase < 0.53)                  return { name:'Full Moon',        emoji:'🌕' }
  if (phase < 0.72)                  return { name:'Waning Gibbous',   emoji:'🌖' }
  if (phase < 0.78)                  return { name:'Last Quarter',     emoji:'🌗' }
  return                                    { name:'Waning Crescent',  emoji:'🌘' }
}

function AstroCard({ emoji, label, value, sub }) {
  return (
    <div style={{
      padding:'16px 14px',
      background:'var(--bg-card)',
      border:'1px solid var(--border)',
      borderRadius:'var(--r-md)',
      flex:1, minWidth:'100px',
    }}>
      <div style={{ fontSize:'22px', marginBottom:'8px' }}>{emoji}</div>
      <div className="label" style={{ marginBottom:'4px' }}>{label}</div>
      <div style={{ fontFamily:'var(--font-display)', fontSize:'22px', color:'var(--txt)', lineHeight:1 }}>
        {value}
      </div>
      {sub && <div className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginTop:'4px' }}>{sub}</div>}
    </div>
  )
}

export default function Astronomy({ location, timezone }) {
  const lang = useAppStore(s => s.lang)

  const data = useMemo(() => {
    if (!location) return null
    const now  = new Date()
    const sun  = SunCalc.getTimes(now, location.lat, location.lon)
    const moon = SunCalc.getMoonIllumination(now)
    const phase = getMoonPhaseName(moon.phase)

    const fmt = (d) => dayjs(d).format('HH:mm')

    // Golden hour: first and last
    const sunPos = SunCalc.getPosition(now, location.lat, location.lon)
    const altDeg = sunPos.altitude * (180 / Math.PI)

    return {
      sunrise:    fmt(sun.sunrise),
      sunset:     fmt(sun.sunset),
      solarNoon:  fmt(sun.solarNoon),
      goldenMorn: fmt(sun.goldenHourEnd),
      goldenEve:  fmt(sun.goldenHour),
      moonPhase:  phase,
      moonFrac:   Math.round(moon.fraction * 100),
      daylightHrs: ((sun.sunset - sun.sunrise) / 3600000).toFixed(1),
      altDeg:     altDeg.toFixed(1),
    }
  }, [location])

  if (!data) return null

  return (
    <div className="card afu" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'16px' }}>{t(lang,'astronomy')}</span>

      <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
        <AstroCard emoji="🌅" label={t(lang,'sunrise')}    value={data.sunrise}    sub="local time" />
        <AstroCard emoji="🌇" label={t(lang,'sunset')}     value={data.sunset}     sub={`${data.daylightHrs}h daylight`} />
        <AstroCard emoji="☀️"  label={t(lang,'solarNoon')}  value={data.solarNoon}  sub={`Alt ${data.altDeg}°`} />
        <AstroCard emoji="🌄"  label={t(lang,'goldenHour')} value={data.goldenMorn} sub={`Eve: ${data.goldenEve}`} />
        <AstroCard emoji={data.moonPhase.emoji} label={t(lang,'moonPhase')}
          value={data.moonPhase.name} sub={`${data.moonFrac}% illuminated`} />
      </div>
    </div>
  )
}