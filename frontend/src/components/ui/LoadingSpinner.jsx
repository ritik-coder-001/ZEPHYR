export default function LoadingSpinner({ message = 'Loading…' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '16px', padding: '100px 24px',
    }}>
      <div style={{ position:'relative', width:'36px', height:'36px' }}>
        <div style={{
          position:'absolute', inset:0,
          border: '2px solid var(--border)',
          borderTopColor: 'var(--cyan)',
          borderRadius: '50%',
          animation: 'spin .75s linear infinite',
        }}/>
        <div style={{
          position:'absolute', inset:'8px',
          border: '1.5px solid var(--border)',
          borderBottomColor: 'var(--amber)',
          borderRadius: '50%',
          animation: 'spin 1.3s linear infinite reverse',
        }}/>
      </div>
      <span className="mono" style={{ fontSize:'11px', color:'var(--txt-3)', letterSpacing:'.08em' }}>
        {message.toUpperCase()}
      </span>
    </div>
  )
}