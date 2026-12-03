const SUGGESTIONS = [
  { icon: '💳', q: 'Break down the total outstanding credit card balance by card tier', tag: 'Breakdown' },
  { icon: '⚖️', q: 'Compare the total balance of Checking vs Savings accounts',        tag: 'Compare'   },
  { icon: '📈', q: 'Show the total transaction amount for each month of 2025',          tag: 'Trend'     },
  { icon: '🎫', q: 'Give me a summary of open support tickets by issue type',           tag: 'Summarize' },
]

export default function WelcomeScreen({ onSend }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 24px', overflowY: 'auto',
    }}>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 44 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '5px 14px', borderRadius: 99, marginBottom: 20,
          background: 'var(--accent-dim)', border: '1px solid var(--border-accent)',
          fontSize: 11, fontWeight: 600, color: 'var(--accent-bright)', letterSpacing: '0.03em',
        }}>
          ⬡ ByteBanker · NatWest Hackathon 2026
        </div>

        <h1 style={{
          fontSize: 38, fontWeight: 800, letterSpacing: '-1.5px',
          lineHeight: 1.1, marginBottom: 14,
        }}>
          Ask anything.{' '}
          <span style={{
            background: 'linear-gradient(120deg, #a78bfa, #6d28d9 45%, #c084fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Trust the answer.
          </span>
        </h1>

        <p style={{ fontSize: 15, color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto', lineHeight: 1.65 }}>
          Ask questions in plain English. ByteBanker translates them into
          verified, source-backed insights from your data.
        </p>
      </div>

      {/* Suggestions */}
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
          Try asking
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {SUGGESTIONS.map(s => (
            <button
              key={s.q}
              onClick={() => onSend(s.q)}
              style={{
                textAlign: 'left', padding: '14px 16px', borderRadius: 'var(--radius)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                cursor: 'pointer', transition: 'all 0.15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--border-accent)'
                e.currentTarget.style.background = 'var(--bg-hover)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.background = 'var(--bg-card)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ fontSize: 18, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: 8 }}>
                {s.q}
              </div>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                background: 'var(--accent-dim)', color: 'var(--accent-bright)',
              }}>
                {s.tag}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
