const TREND_COLOR = {
  up:      'var(--green)',
  down:    'var(--red)',
  neutral: 'var(--text-primary)',
}

const DELTA_COLOR = {
  up:      'var(--green)',
  down:    'var(--red)',
  neutral: 'var(--text-secondary)',
}

export default function KpiRow({ cards }) {
  if (!cards?.length) return null

  return (
    <div style={{ display: 'flex', gap: 8, margin: '12px 0', flexWrap: 'wrap' }}>
      {cards.map((card, i) => (
        <div
          key={i}
          style={{
            flex: 1, minWidth: 90, padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-panel)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 3 }}>
            {card.label}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: TREND_COLOR[card.trend] ?? 'var(--text-primary)' }}>
            {card.value}
          </div>
          {card.delta && (
            <div style={{ fontSize: 11, fontWeight: 600, marginTop: 2, color: DELTA_COLOR[card.trend] ?? 'var(--text-secondary)' }}>
              {card.delta}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
