export default function TypingIndicator() {
  return (
    <div className="animate-fade-up" style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
      <Avatar />
      <div>
        <Sender />
        <div style={{
          padding: '10px 14px',
          borderRadius: '4px 10px 10px 10px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          display: 'inline-flex', gap: 4, alignItems: 'center',
        }}>
          <div className="dot" />
          <div className="dot" />
          <div className="dot" />
        </div>
      </div>
    </div>
  )
}

export function Avatar({ user = false }) {
  return (
    <div style={{
      width: 28, height: 28, borderRadius: 8, flexShrink: 0, marginTop: 2,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 700,
      background: user
        ? 'linear-gradient(135deg, #1e3a8a, #2563eb)'
        : 'linear-gradient(135deg, #6d28d9, #9333ea)',
      boxShadow: user ? 'none' : '0 0 10px rgba(109,40,217,0.3)',
      color: '#fff',
    }}>
      {user ? 'U' : '⬡'}
    </div>
  )
}

export function Sender({ children = 'ByteBanker AI' }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5, letterSpacing: '0.02em' }}>
      {children}
    </div>
  )
}
