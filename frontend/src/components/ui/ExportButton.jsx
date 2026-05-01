import { useState, useRef, useEffect } from 'react'
import { saveAs } from 'file-saver'

/* ── helpers ──────────────────────────────────────────────────────────────── */

function toCSV(rows, headers) {
  const escape = (v) => {
    const s = String(v ?? '')
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [headers.join(',')]
  rows.forEach(r => lines.push(headers.map(h => escape(r[h])).join(',')))
  return lines.join('\n')
}

function toJSON(data) {
  return JSON.stringify(data, null, 2)
}

function toTSV(rows, headers) {
  const lines = [headers.join('\t')]
  rows.forEach(r => lines.push(headers.map(h => String(r[h] ?? '')).join('\t')))
  return lines.join('\n')
}

function buildWeatherHTML(weather, forecast, location, title) {
  const now = new Date().toLocaleString()
  const dailyRows = (forecast?.daily || []).map(d => `
    <tr>
      <td>${new Date(d.timestamp * 1000).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</td>
      <td>${d.condition?.description || ''}</td>
      <td>${Math.round(d.temp_min)}°C</td>
      <td>${Math.round(d.temp_max)}°C</td>
      <td>${d.humidity}%</td>
      <td>${d.wind_speed.toFixed(1)} m/s</td>
      <td>${Math.round(d.pop * 100)}%</td>
    </tr>`).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>${title}</title>
<style>
  body{font-family:'Segoe UI',sans-serif;margin:40px;color:#111;background:#fff;font-size:14px}
  h1{font-size:28px;font-weight:700;margin-bottom:4px}
  .meta{color:#666;font-size:12px;margin-bottom:28px}
  .section{margin-bottom:32px}
  .section h2{font-size:14px;text-transform:uppercase;letter-spacing:.10em;color:#888;border-bottom:1px solid #e5e5e5;padding-bottom:6px;margin-bottom:14px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
  .stat{border:1px solid #e5e5e5;border-radius:8px;padding:14px}
  .stat .lbl{font-size:10px;text-transform:uppercase;letter-spacing:.10em;color:#999;margin-bottom:4px}
  .stat .val{font-size:22px;font-weight:700;color:#0891B2}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{background:#f5f5f5;text-align:left;padding:8px 12px;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#666;border-bottom:2px solid #e5e5e5}
  td{padding:9px 12px;border-bottom:1px solid #f0f0f0;color:#222}
  tr:nth-child(even) td{background:#fafafa}
  .footer{margin-top:40px;font-size:11px;color:#bbb;border-top:1px solid #e5e5e5;padding-top:12px}
</style></head>
<body>
<h1>ZEPHYR Weather Report</h1>
<div class="meta">Generated ${now} · ${location?.city}, ${location?.country} · Powered by OpenWeatherMap</div>

${weather ? `
<div class="section">
  <h2>Current Conditions</h2>
  <div class="grid">
    <div class="stat"><div class="lbl">Temperature</div><div class="val">${Math.round(weather.temp)}°C</div></div>
    <div class="stat"><div class="lbl">Feels Like</div><div class="val">${Math.round(weather.feels_like)}°C</div></div>
    <div class="stat"><div class="lbl">Humidity</div><div class="val">${weather.humidity}%</div></div>
    <div class="stat"><div class="lbl">Wind Speed</div><div class="val">${weather.wind_speed.toFixed(1)} m/s</div></div>
    <div class="stat"><div class="lbl">Pressure</div><div class="val">${weather.pressure} hPa</div></div>
    <div class="stat"><div class="lbl">UV Index</div><div class="val">${weather.uv_index.toFixed(1)}</div></div>
    <div class="stat"><div class="lbl">Visibility</div><div class="val">${(weather.visibility/1000).toFixed(1)} km</div></div>
    <div class="stat"><div class="lbl">Cloud Cover</div><div class="val">${weather.clouds}%</div></div>
  </div>
</div>` : ''}

${dailyRows ? `
<div class="section">
  <h2>5-Day Forecast</h2>
  <table>
    <thead><tr><th>Date</th><th>Condition</th><th>Min</th><th>Max</th><th>Humidity</th><th>Wind</th><th>Rain%</th></tr></thead>
    <tbody>${dailyRows}</tbody>
  </table>
</div>` : ''}

<div class="footer">ZEPHYR Weather Intelligence · Data from OpenWeatherMap</div>
</body></html>`
}

function buildExtendedHTML(monthly, location, months, modelInfo) {
  const now = new Date().toLocaleString()
  const rows = (monthly || []).map(m => `
    <tr>
      <td>${m.month}</td>
      <td>${m.temp_avg.toFixed(1)}°C</td>
      <td>${m.temp_min.toFixed(1)}°C</td>
      <td>${m.temp_max.toFixed(1)}°C</td>
      <td>${m.rainfall_mm.toFixed(1)} mm</td>
      <td>${Math.round(m.confidence * 100)}%</td>
    </tr>`).join('')

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>ZEPHYR Long-Range Forecast</title>
<style>
  body{font-family:'Segoe UI',sans-serif;margin:40px;color:#111;background:#fff;font-size:14px}
  h1{font-size:28px;font-weight:700;margin-bottom:4px}
  .meta{color:#666;font-size:12px;margin-bottom:8px}
  .model{color:#0891B2;font-size:11px;font-family:monospace;margin-bottom:28px;background:#f0f9ff;padding:8px 12px;border-radius:4px;border-left:3px solid #0891B2}
  .section h2{font-size:14px;text-transform:uppercase;letter-spacing:.10em;color:#888;border-bottom:1px solid #e5e5e5;padding-bottom:6px;margin-bottom:14px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{background:#f5f5f5;text-align:left;padding:8px 12px;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#666;border-bottom:2px solid #e5e5e5}
  td{padding:10px 12px;border-bottom:1px solid #f0f0f0;color:#222}
  tr:nth-child(even) td{background:#fafafa}
  .conf-high{color:#059669;font-weight:600}
  .conf-mid{color:#D97706;font-weight:600}
  .conf-low{color:#E11D48;font-weight:600}
  .footer{margin-top:40px;font-size:11px;color:#bbb;border-top:1px solid #e5e5e5;padding-top:12px}
  .note{background:#fffbeb;border:1px solid #fde68a;padding:10px 14px;border-radius:6px;font-size:12px;color:#92400e;margin-bottom:20px}
</style></head>
<body>
<h1>ZEPHYR Long-Range Forecast</h1>
<div class="meta">Generated ${now} · ${location?.city || 'Unknown'}, ${location?.country || ''} · ${months}-month forecast</div>
<div class="model">${modelInfo || 'AI Climate Model'}</div>
<div class="note">⚠ Extended forecasts are statistical estimates based on historical climate patterns. Confidence decreases with forecast distance. Use for planning purposes only.</div>
<div class="section">
  <table>
    <thead><tr><th>Month</th><th>Avg Temp</th><th>Min Temp</th><th>Max Temp</th><th>Rainfall</th><th>Confidence</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>
<div class="footer">ZEPHYR Weather Intelligence · Statistical Climate Model v1.1</div>
</body></html>`
}

/* ── ExportButton component ──────────────────────────────────────────────── */

export default function ExportButton({ mode = 'dashboard', weather, forecast, location, extended, months, modelInfo }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const getFilename = (ext) => {
    const city = (location?.city || 'weather').replace(/\s+/g, '-').toLowerCase()
    const date = new Date().toISOString().slice(0, 10)
    return `zephyr-${city}-${date}.${ext}`
  }

  const exportCSV = () => {
    if (mode === 'dashboard') {
      const rows = (forecast?.daily || []).map(d => ({
        Date: new Date(d.timestamp*1000).toLocaleDateString(),
        Condition: d.condition?.description || '',
        'Min Temp (°C)': Math.round(d.temp_min),
        'Max Temp (°C)': Math.round(d.temp_max),
        'Humidity (%)': d.humidity,
        'Wind (m/s)': d.wind_speed.toFixed(1),
        'Rain Prob (%)': Math.round(d.pop * 100),
      }))
      const headers = ['Date','Condition','Min Temp (°C)','Max Temp (°C)','Humidity (%)','Wind (m/s)','Rain Prob (%)']
      const blob = new Blob([toCSV(rows, headers)], { type:'text/csv;charset=utf-8' })
      saveAs(blob, getFilename('csv'))
    } else {
      const rows = (extended?.monthly || []).map(m => ({
        Month: m.month,
        'Avg Temp (°C)': m.temp_avg.toFixed(1),
        'Min Temp (°C)': m.temp_min.toFixed(1),
        'Max Temp (°C)': m.temp_max.toFixed(1),
        'Rainfall (mm)': m.rainfall_mm.toFixed(1),
        'Confidence (%)': Math.round(m.confidence * 100),
      }))
      const headers = ['Month','Avg Temp (°C)','Min Temp (°C)','Max Temp (°C)','Rainfall (mm)','Confidence (%)']
      const blob = new Blob([toCSV(rows, headers)], { type:'text/csv;charset=utf-8' })
      saveAs(blob, getFilename('csv'))
    }
    setOpen(false)
  }

  const exportJSON = () => {
    const payload = mode === 'dashboard'
      ? { generated: new Date().toISOString(), location, current: weather, forecast: forecast?.daily || [] }
      : { generated: new Date().toISOString(), location, months, modelInfo, monthly: extended?.monthly || [] }
    const blob = new Blob([toJSON(payload)], { type:'application/json' })
    saveAs(blob, getFilename('json'))
    setOpen(false)
  }

  const exportTSV = () => {
    if (mode === 'dashboard') {
      const rows = (forecast?.daily || []).map(d => ({
        Date: new Date(d.timestamp*1000).toLocaleDateString(),
        Condition: d.condition?.description || '',
        MinTemp: Math.round(d.temp_min),
        MaxTemp: Math.round(d.temp_max),
        Humidity: d.humidity,
        Wind: d.wind_speed.toFixed(1),
        RainProb: Math.round(d.pop*100),
      }))
      const blob = new Blob([toTSV(rows, ['Date','Condition','MinTemp','MaxTemp','Humidity','Wind','RainProb'])], { type:'text/tab-separated-values' })
      saveAs(blob, getFilename('tsv'))
    } else {
      const rows = (extended?.monthly || []).map(m => ({
        Month: m.month, AvgTemp: m.temp_avg.toFixed(1),
        MinTemp: m.temp_min.toFixed(1), MaxTemp: m.temp_max.toFixed(1),
        Rainfall: m.rainfall_mm.toFixed(1), Confidence: Math.round(m.confidence*100),
      }))
      const blob = new Blob([toTSV(rows, ['Month','AvgTemp','MinTemp','MaxTemp','Rainfall','Confidence'])], { type:'text/tab-separated-values' })
      saveAs(blob, getFilename('tsv'))
    }
    setOpen(false)
  }

  const exportHTML = () => {
    const html = mode === 'dashboard'
      ? buildWeatherHTML(weather, forecast, location, 'ZEPHYR Weather Report')
      : buildExtendedHTML(extended?.monthly, location, months, modelInfo)
    const blob = new Blob([html], { type:'text/html;charset=utf-8' })
    saveAs(blob, getFilename('html'))
    setOpen(false)
  }

  const ITEMS = [
    { label:'Export as CSV',  desc:'Spreadsheet compatible',  icon:'⊞', fn: exportCSV  },
    { label:'Export as JSON', desc:'Raw structured data',      icon:'{ }', fn: exportJSON },
    { label:'Export as TSV',  desc:'Excel / Numbers import',  icon:'⋮⋮', fn: exportTSV  },
    { label:'Export as HTML', desc:'Printable report',         icon:'⎙', fn: exportHTML },
  ]

  return (
    <div ref={ref} style={{ position:'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display:'flex', alignItems:'center', gap:'6px',
          padding:'7px 14px',
          background: open ? 'var(--txt)' : 'var(--bg-card)',
          border:'1px solid var(--border-md)',
          borderRadius:'var(--r-sm)',
          color: open ? 'var(--bg)' : 'var(--txt-2)',
          fontFamily:'var(--font-sans)', fontSize:'12px', fontWeight:500,
          cursor:'pointer', transition:'all .15s',
        }}
        onMouseEnter={e => { if(!open){ e.currentTarget.style.borderColor='var(--txt)'; e.currentTarget.style.color='var(--txt)' } }}
        onMouseLeave={e => { if(!open){ e.currentTarget.style.borderColor='var(--border-md)'; e.currentTarget.style.color='var(--txt-2)' } }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Export
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {open && (
        <div className="export-dropdown">
          {ITEMS.map(item => (
            <div key={item.label} className="export-item" onClick={item.fn}>
              <span className="mono" style={{ fontSize:'14px', width:'20px', flexShrink:0 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize:'13px', color:'var(--txt)', fontWeight:500 }}>{item.label}</div>
                <div style={{ fontSize:'11px', color:'var(--txt-3)', fontFamily:'var(--font-mono)' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}