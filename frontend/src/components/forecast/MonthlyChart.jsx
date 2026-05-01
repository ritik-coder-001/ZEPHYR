import {
  ResponsiveContainer, ComposedChart, Area, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart,
} from 'recharts'

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background:'var(--bg-surface)', border:'1px solid var(--border-md)',
      borderRadius:'var(--r-md)', padding:'12px 16px',
      fontFamily:'var(--font-mono)', fontSize:'11px', color:'var(--txt)',
      boxShadow:'var(--shadow)', maxWidth:'220px',
    }}>
      <div style={{ fontFamily:'var(--font-sans)', fontWeight:600, fontSize:'13px', marginBottom:'8px' }}>{label}</div>
      {payload.map(p => p.value !== undefined && (
        <div key={p.name} style={{ color:p.color || 'var(--txt-2)', marginTop:'3px' }}>
          {p.name}: {typeof p.value==='number' ? p.value.toFixed(1) : p.value}
          {p.name.includes('Temp') || p.name==='Feels Like' ? '°C' : p.name==='Rainfall'||p.name==='Rain' ? 'mm' : p.name==='Confidence' ? '%' : ''}
        </div>
      ))}
    </div>
  )
}

/* Confidence bar chart */
function ConfidenceChart({ data }) {
  const d = data.map(m => ({ month: m.month, Confidence: Math.round(m.confidence * 100) }))
  return (
    <div className="card" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'4px' }}>Forecast confidence by month</span>
      <p className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginBottom:'18px' }}>
        Reliability degrades ~5.5% per month beyond month 1
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={d} margin={{ top:5, right:10, left:-20, bottom:5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fill:'var(--txt-3)', fontSize:10, fontFamily:'Geist Mono' }} />
          <YAxis domain={[0,100]} unit="%" tick={{ fill:'var(--txt-3)', fontSize:10 }} />
          <Tooltip content={<Tip />} />
          <Bar dataKey="Confidence" radius={[4,4,0,0]} maxBarSize={32}
            fill="var(--cyan)" opacity={0.75}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* Rainfall bar chart */
function RainfallChart({ data }) {
  const d = data.map(m => ({ month: m.month, Rain: parseFloat(m.rainfall_mm.toFixed(1)) }))
  return (
    <div className="card" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'4px' }}>Monthly rainfall estimate</span>
      <p className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginBottom:'18px' }}>
        Based on latitude-zone seasonal patterns
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={d} margin={{ top:5, right:10, left:-20, bottom:5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fill:'var(--txt-3)', fontSize:10, fontFamily:'Geist Mono' }} />
          <YAxis unit="mm" tick={{ fill:'var(--txt-3)', fontSize:10 }} />
          <Tooltip content={<Tip />} />
          <Bar dataKey="Rain" radius={[4,4,0,0]} maxBarSize={32}
            fill="var(--violet)" opacity={0.70}/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* Temperature band chart (main) */
function TempBandChart({ data, modelInfo }) {
  const chartData = data.map(m => ({
    month: m.month,
    'Max Temp':  parseFloat(m.temp_max.toFixed(1)),
    'Avg Temp':  parseFloat(m.temp_avg.toFixed(1)),
    'Min Temp':  parseFloat(m.temp_min.toFixed(1)),
  }))

  return (
    <div className="card" style={{ padding:'28px' }}>
      <span className="label" style={{ display:'block', marginBottom:'4px' }}>Temperature band forecast</span>
      {modelInfo && <p className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginBottom:'20px' }}>{modelInfo}</p>}
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={chartData} margin={{ top:5, right:10, left:-10, bottom:5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="month" tick={{ fill:'var(--txt-3)', fontSize:10, fontFamily:'Geist Mono' }} />
          <YAxis unit="°" tick={{ fill:'var(--txt-3)', fontSize:10 }} />
          <Tooltip content={<Tip />} />
          <Legend wrapperStyle={{ fontSize:'11px', fontFamily:'Geist Mono', color:'var(--txt-2)', paddingTop:'12px' }}/>
          <Area type="monotone" dataKey="Max Temp" fill="rgba(245,158,11,.12)" stroke="var(--amber)" strokeWidth={1.5} dot={false}/>
          <Area type="monotone" dataKey="Avg Temp" fill="rgba(6,182,212,.12)"  stroke="var(--cyan)"  strokeWidth={2} dot={{ r:3, fill:'var(--cyan)', strokeWidth:0 }}/>
          <Area type="monotone" dataKey="Min Temp" fill="rgba(16,185,129,.08)" stroke="var(--green)" strokeWidth={1.5} dot={false}/>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

/* Seasonal radar — shows relative strength of 4 climate variables */
function SeasonalRadar({ data }) {
  if (data.length < 3) return null

  // Normalise each dimension 0-100
  const maxRain = Math.max(...data.map(d => d.rainfall_mm)) || 1
  const maxTemp = Math.max(...data.map(d => d.temp_max))    || 1

  const radarData = data.map(m => ({
    month: m.month,
    'Heat Index':    Math.round((m.temp_max / maxTemp) * 100),
    'Coolness':      Math.round(100 - (m.temp_min / maxTemp) * 100),
    'Rain Risk':     Math.round((m.rainfall_mm / maxRain) * 100),
    'Stability':     Math.round(m.confidence * 100),
  }))

  return (
    <div className="card" style={{ padding:'24px' }}>
      <span className="label" style={{ display:'block', marginBottom:'4px' }}>Seasonal profile radar</span>
      <p className="mono" style={{ fontSize:'10px', color:'var(--txt-3)', marginBottom:'12px' }}>
        Normalised climate indices per month (select first month shown)
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <RadarChart data={[radarData[0]]} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="month" tick={{ fill:'var(--txt-3)', fontSize:10, fontFamily:'Geist Mono' }}/>
          <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false}/>
          <Radar name="Heat Index" dataKey="Heat Index" stroke="var(--amber)" fill="var(--amber)" fillOpacity={0.15}/>
          <Radar name="Rain Risk"  dataKey="Rain Risk"  stroke="var(--cyan)"  fill="var(--cyan)"  fillOpacity={0.15}/>
          <Radar name="Stability"  dataKey="Stability"  stroke="var(--green)" fill="var(--green)" fillOpacity={0.12}/>
          <Legend wrapperStyle={{ fontSize:'11px', fontFamily:'Geist Mono', color:'var(--txt-2)' }}/>
          <Tooltip content={<Tip />}/>
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* Seasonal summary cards */
function SeasonalSummary({ data }) {
  if (!data.length) return null
  const avgTemp   = (data.reduce((s,m) => s+m.temp_avg,   0) / data.length).toFixed(1)
  const peakRain  = data.reduce((a,m) => m.rainfall_mm > (a?.rainfall_mm||0) ? m : a, null)
  const hottest   = data.reduce((a,m) => m.temp_max > (a?.temp_max||0) ? m : a, null)
  const coolest   = data.reduce((a,m) => m.temp_min < (a?.temp_min||99) ? m : a, null)
  const avgConf   = Math.round(data.reduce((s,m) => s+m.confidence, 0) / data.length * 100)

  const cards = [
    { label:'Avg temperature', value:`${avgTemp}°C`,               sub:'across forecast period' },
    { label:'Hottest month',   value:hottest?.month || '—',          sub:`${hottest?.temp_max.toFixed(1)}°C max` },
    { label:'Coolest month',   value:coolest?.month || '—',          sub:`${coolest?.temp_min.toFixed(1)}°C min` },
    { label:'Peak rainfall',   value:peakRain?.month || '—',         sub:`${peakRain?.rainfall_mm.toFixed(1)} mm` },
    { label:'Avg confidence',  value:`${avgConf}%`,                 sub:'model reliability' },
  ]

  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:'8px' }}>
      {cards.map(c => (
        <div key={c.label} className="card" style={{ padding:'16px 14px' }}>
          <div className="label" style={{ marginBottom:'8px' }}>{c.label}</div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'26px', lineHeight:1, color:'var(--cyan)', marginBottom:'4px' }}>
            {c.value}
          </div>
          <div className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>{c.sub}</div>
        </div>
      ))}
    </div>
  )
}

export default function MonthlyChart({ data, modelInfo }) {
  if (!data?.length) return null

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
      <SeasonalSummary data={data} />
      <TempBandChart data={data} modelInfo={modelInfo} />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:'12px' }}>
        <RainfallChart data={data} />
        <ConfidenceChart data={data} />
      </div>
      <SeasonalRadar data={data} />
    </div>
  )
}