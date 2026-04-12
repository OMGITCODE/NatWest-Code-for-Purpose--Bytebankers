'use client'

import { useState } from 'react'

const STYLES = {
  positive: { bar: 'var(--green)',  badge: { background: 'rgba(22,163,74,0.15)',  color: 'var(--green)' } },
  negative: { bar: 'var(--red)',    badge: { background: 'rgba(220,38,38,0.15)',  color: 'var(--red)'   } },
  neutral:  { bar: 'var(--amber)',  badge: { background: 'rgba(217,119,6,0.15)',  color: 'var(--amber)' } },
}

export default function InsightCard({ type, badge, metric, title, summary, source, onDrill }) {
  const [hov, setHov] = useState(false)
  const s = STYLES[type] ?? STYLES.neutral

  return (
    <div
      onClick={onDrill}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative', padding: '16px 16px 16px 20px',
        borderRadius: 'var(--radius)', cursor: 'pointer', overflow: 'hidden',
        background: 'var(--bg-card)',
        border: `1px solid ${hov ? 'var(--border-accent)' : 'var(--border)'}`,
        transform: hov ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hov ? '0 8px 28px rgba(0,0,0,0.35)' : 'none',
        transition: 'all 0.18s',
      }}
    >
      {/* colour bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', background: s.bar }} />

      {/* header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{metric}</div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, flexShrink: 0, ...s.badge }}>
          {badge}
        </span>
      </div>

      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.35, marginBottom: 7 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {summary}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{source}</div>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-bright)' }}>Drill in →</div>
      </div>
    </div>
  )
}
