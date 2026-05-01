import { useState } from 'react'
import useAppStore from '../../store/useAppStore'
import { t } from '../../i18n/translations'

export default function FavoritesPanel() {
  const { favorites, removeFavorite, setLocation, location, addFavorite, lang } = useAppStore()
  const [open, setOpen] = useState(false)

  const isCurrentFav = location && favorites.find(
    f => f.city === location.city && f.country === location.country
  )

  return (
    <div style={{ position:'relative' }}>
      <button onClick={() => setOpen(o => !o)} title={t(lang,'savedLocations')} style={{
        display:'flex', alignItems:'center', gap:'5px',
        padding:'6px 11px',
        background: open ? 'var(--cyan-bg)' : 'var(--bg-card)',
        border:`1px solid ${open ? 'var(--border-cyan)' : 'var(--border)'}`,
        borderRadius:'var(--r-sm)', cursor:'pointer',
        color: open ? 'var(--cyan)' : 'var(--txt-2)',
        fontFamily:'var(--font-sans)', fontSize:'12px',
        transition:'all .15s', position:'relative',
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill={open?'var(--cyan)':'none'}
          stroke={open?'var(--cyan)':'currentColor'} strokeWidth="2" strokeLinecap="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        {favorites.length > 0 && (
          <span style={{
            minWidth:'14px', height:'14px', borderRadius:'7px',
            background:'var(--cyan)', color:'#000',
            fontSize:'9px', fontWeight:700, fontFamily:'var(--font-mono)',
            display:'flex', alignItems:'center', justifyContent:'center', padding:'0 3px',
          }}>
            {favorites.length}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 6px)', right:0,
          background:'var(--bg-surface)',
          border:'1px solid var(--border-md)',
          borderRadius:'var(--r-md)',
          boxShadow:'var(--shadow)',
          minWidth:'220px', zIndex:300, overflow:'hidden',
        }}>
          <div style={{ padding:'10px 14px 8px', borderBottom:'1px solid var(--border)' }}>
            <span className="label">{t(lang,'savedLocations')}</span>
          </div>

          {/* Add current */}
          {location && (
            <div style={{ padding:'8px 12px', borderBottom:'1px solid var(--border)' }}>
              <button
                onClick={() => isCurrentFav ? null : addFavorite(location)}
                disabled={!!isCurrentFav}
                style={{
                  width:'100%', padding:'7px 12px',
                  background: isCurrentFav ? 'var(--bg-card)' : 'var(--cyan-bg)',
                  border:`1px solid ${isCurrentFav ? 'var(--border)' : 'var(--border-cyan)'}`,
                  borderRadius:'var(--r-xs)', cursor: isCurrentFav ? 'default':'pointer',
                  color: isCurrentFav ? 'var(--txt-3)' : 'var(--cyan)',
                  fontSize:'12px', fontFamily:'var(--font-sans)', fontWeight:500,
                  display:'flex', alignItems:'center', gap:'6px',
                }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  {isCurrentFav ? <polyline points="20 6 9 17 4 12"/> : <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>}
                </svg>
                {isCurrentFav ? `${location.city} saved` : `Save ${location.city}`}
              </button>
            </div>
          )}

          {favorites.length === 0 ? (
            <div style={{ padding:'20px 14px', textAlign:'center' }}>
              <p className="mono" style={{ fontSize:'11px', color:'var(--txt-3)' }}>No saved locations yet.</p>
            </div>
          ) : (
            favorites.map(fav => (
              <div key={fav.id} style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'10px 12px',
                borderBottom:'1px solid var(--border)',
                background:'transparent', transition:'background .1s',
              }}
                onMouseEnter={e => e.currentTarget.style.background='var(--bg-card-hov)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}
              >
                <button onClick={() => { setLocation(fav); setOpen(false) }} style={{
                  background:'none', border:'none', cursor:'pointer',
                  textAlign:'left', flex:1, padding:0,
                }}>
                  <div style={{ fontSize:'13px', color:'var(--txt)', fontWeight:500 }}>{fav.city}</div>
                  <div className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>{fav.country}</div>
                </button>
                <button onClick={() => removeFavorite(fav.id)} style={{
                  background:'none', border:'none', cursor:'pointer',
                  color:'var(--txt-3)', padding:'2px',
                  transition:'color .1s',
                }}
                  onMouseEnter={e => e.currentTarget.style.color='var(--rose)'}
                  onMouseLeave={e => e.currentTarget.style.color='var(--txt-3)'}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}