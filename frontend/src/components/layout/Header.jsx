import { Link, useLocation as useRouterLocation } from 'react-router-dom'
import ThemeToggle from '../ui/ThemeToggle'
import LocationSearch from '../ui/LocationSearch'
import LanguageSwitcher from '../ui/LanguageSwitcher'
import FavoritesPanel from '../ui/FavoritesPanel'
import useAppStore from '../../store/useAppStore'
import { t } from '../../i18n/translations'

function Wordmark() {
  return (
    <Link to="/" style={{ textDecoration:'none', display:'flex', flexDirection:'column', gap:'1px', flexShrink:0 }}>
      <span style={{
        fontFamily: 'var(--font-display)',
        fontSize: '22px', fontWeight: 600,
        letterSpacing: '.06em', color: 'var(--txt)', lineHeight: 1,
      }}>ZEPHYR</span>
      <div style={{ height:'1px', background:'var(--txt)', opacity:.20 }}/>
      <span className="mono" style={{ fontSize:'8px', letterSpacing:'.20em', color:'var(--txt-3)' }}>
        WEATHER INTELLIGENCE
      </span>
    </Link>
  )
}

function NavLink({ to, label, active }) {
  return (
    <Link to={to} style={{
      position:'relative', padding:'6px 2px',
      fontSize:'13px', fontWeight: active ? 500 : 400,
      textDecoration:'none',
      color: active ? 'var(--txt)' : 'var(--txt-2)',
      fontFamily:'var(--font-sans)', transition:'color .15s',
      whiteSpace:'nowrap',
    }}
      onMouseEnter={e => { if(!active) e.currentTarget.style.color='var(--txt)' }}
      onMouseLeave={e => { if(!active) e.currentTarget.style.color='var(--txt-2)' }}
    >
      {label}
      <span style={{
        position:'absolute', bottom:0, left:0,
        height:'1px', width: active ? '100%' : '0%',
        background:'var(--cyan)',
        transition:'width .22s var(--ease)', display:'block',
      }}/>
    </Link>
  )
}

export default function Header() {
  const path     = useRouterLocation().pathname
  const location = useAppStore((s) => s.location)
  const lang     = useAppStore((s) => s.lang)

  return (
    <header style={{
      position:'sticky', top:0, zIndex:200,
      height:'54px',
      background:'var(--header-bg)',
      backdropFilter:'blur(20px) saturate(1.4)',
      WebkitBackdropFilter:'blur(20px) saturate(1.4)',
      borderBottom:'1px solid var(--border)',
      padding:'0 24px',
      display:'flex', alignItems:'center',
      justifyContent:'space-between', gap:'16px',
    }}>
      <Wordmark />

      <nav style={{ display:'flex', gap:'22px', alignItems:'center' }}>
        <NavLink to="/"         label={t(lang,'dashboard')}  active={path==='/'} />
        <NavLink to="/extended" label={t(lang,'longRange')}  active={path==='/extended'} />
        <NavLink to="/custom"   label={t(lang,'customDate')} active={path==='/custom'} />
      </nav>

      <div style={{ display:'flex', alignItems:'center', gap:'8px', flexShrink:0 }}>
        {location && (
          <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
            <span className="live"/>
            <span className="mono" style={{ fontSize:'10px', color:'var(--txt-3)' }}>
              {location.city}, {location.country}
            </span>
          </div>
        )}
        <LocationSearch />
        <FavoritesPanel />
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  )
}