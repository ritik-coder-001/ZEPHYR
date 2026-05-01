import { useState } from 'react'
import { searchCity } from '../../api/weatherApi'
import useAppStore from '../../store/useAppStore'
import toast from 'react-hot-toast'

export default function LocationSearch() {
  const [query,   setQuery]   = useState('')
  const [loading, setLoading] = useState(false)
  const setLocation = useAppStore((s) => s.setLocation)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q || loading) return
    setLoading(true)
    try {
      const loc = await searchCity(q)
      setLocation(loc)
      setQuery('')
      toast.success(`${loc.city}, ${loc.country}`)
    } catch {
      toast.error('City not found.')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: 'var(--bg-input)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-sm)',
        padding: '6px 12px',
        transition: 'border-color .18s',
      }}
        onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--border-md)'}
        onBlurCapture={e  => e.currentTarget.style.borderColor = 'var(--border)'}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="var(--txt-3)" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text" value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city…"
          disabled={loading}
          style={{
            background: 'none', border: 'none', outline: 'none',
            color: 'var(--txt)',
            fontFamily: 'var(--font-sans)', fontSize: '13px',
            width: '140px',
          }}
        />
        {loading && (
          <div style={{
            width: '11px', height: '11px', flexShrink: 0,
            border: '1.5px solid var(--border-md)',
            borderTopColor: 'var(--cyan)',
            borderRadius: '50%',
            animation: 'spin .7s linear infinite',
          }} />
        )}
      </div>
    </form>
  )
}