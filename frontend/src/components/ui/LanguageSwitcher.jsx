import { useState, useRef, useEffect } from 'react'
import useAppStore from '../../store/useAppStore'
import { LANGUAGES } from '../../i18n/translations'

export default function LanguageSwitcher() {
  const { lang, setLang } = useAppStore()
  const [open, setOpen]   = useState(false)
  const ref = useRef()

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const current = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0]

  return (
    <div ref={ref} style={{ position:'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display:'flex', alignItems:'center', gap:'6px',
        padding:'6px 11px',
        background:'var(--bg-card)', border:'1px solid var(--border)',
        borderRadius:'var(--r-sm)', cursor:'pointer',
        color:'var(--txt-2)', fontFamily:'var(--font-sans)', fontSize:'12px',
        transition:'all .15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor='var(--border-md)'; e.currentTarget.style.color='var(--txt)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--txt-2)' }}
      >
        <span style={{ fontSize:'14px' }}>{current.flag}</span>
        <span className="mono" style={{ fontSize:'10px', letterSpacing:'.06em' }}>
          {current.code.toUpperCase()}
        </span>
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 6px)', right:0,
          background:'var(--bg-surface)',
          border:'1px solid var(--border-md)',
          borderRadius:'var(--r-md)',
          boxShadow:'var(--shadow)',
          minWidth:'170px', zIndex:300,
          overflow:'hidden',
          maxHeight:'280px', overflowY:'auto',
        }}>
          {LANGUAGES.map(l => (
            <div key={l.code}
              onClick={() => { setLang(l.code); setOpen(false) }}
              style={{
                display:'flex', alignItems:'center', gap:'10px',
                padding:'9px 14px',
                background: l.code===lang ? 'var(--cyan-bg)' : 'transparent',
                cursor:'pointer', transition:'background .1s',
                borderBottom:'1px solid var(--border)',
              }}
              onMouseEnter={e => { if(l.code!==lang) e.currentTarget.style.background='var(--bg-card-hov)' }}
              onMouseLeave={e => { if(l.code!==lang) e.currentTarget.style.background='transparent' }}
            >
              <span style={{ fontSize:'16px' }}>{l.flag}</span>
              <div>
                <div style={{ fontSize:'13px', color: l.code===lang ? 'var(--cyan)':'var(--txt)', fontWeight: l.code===lang?500:400 }}>
                  {l.label}
                </div>
                <div className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>{l.code}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}