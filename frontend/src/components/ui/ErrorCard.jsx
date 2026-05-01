export default function ErrorCard({ message, onRetry }) {
  return (
    <div className="card" style={{
      padding: '40px 32px', textAlign: 'center',
      border: '1px solid var(--rose-bg)',
      maxWidth: '500px', margin: '0 auto',
    }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '50%',
        background: 'var(--rose-bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 16px',
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="var(--rose)" strokeWidth="2" strokeLinecap="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
      <p style={{ fontSize:'14px', fontWeight:500, color:'var(--txt)', marginBottom:'6px' }}>
        Something went wrong
      </p>
      <p style={{ fontSize:'13px', color:'var(--txt-2)', marginBottom:'20px', lineHeight:1.7 }}>
        {message}
      </p>
      {onRetry && (
        <button onClick={onRetry} style={{
          padding: '8px 20px',
          background: 'var(--txt)',
          color: 'var(--bg)',
          border: 'none', borderRadius: 'var(--r-sm)',
          fontSize: '13px', fontFamily: 'var(--font-sans)',
          fontWeight: 500, cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: '6px',
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
          Retry
        </button>
      )}
    </div>
  )
}