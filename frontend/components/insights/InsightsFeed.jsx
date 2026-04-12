import InsightCard from './InsightCard'

const INSIGHTS = [
  {
    type: 'negative',
    badge: '▼ ANOMALY',
    metric: 'Revenue · South Region',
    title: 'Revenue fell 11% — South region biggest driver',
    summary: 'South region accounted for 40% of the total decline, driven by reduced ad spend and lower Retail channel volumes.',
    source: 'fact_metrics · dim_region',
  },
  {
    type: 'positive',
    badge: '▲ GROWTH',
    metric: 'Signups · All Regions',
    title: 'Signups grew 5% week-on-week',
    summary: 'New user signups hit 1,240 this week, up from 1,181. East region led growth at +12%, driven by a targeted digital campaign.',
    source: 'fact_metrics · dim_channel',
  },
  {
    type: 'neutral',
    badge: '⚠ WATCH',
    metric: 'Customer Complaints',
    title: 'Complaints stable but Product B spike flagged',
    summary: 'Overall complaints held flat at 342. However, Product B saw an 18% uptick in the West region.',
    source: 'fact_metrics · dim_product',
  },
  {
    type: 'positive',
    badge: '▲ IMPROVED',
    metric: 'Churn Rate',
    title: 'Churn rate improved to 2.1% — lowest in 6 months',
    summary: 'Churn dropped from 2.8% to 2.1% this week. North and East regions now below 2%.',
    source: 'fact_metrics · metrics.yaml',
  },
]

export default function InsightsFeed({ onDrill }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>
          📡 Insights Feed
        </div>
        <div style={{
          fontSize: 12, padding: '5px 13px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
          background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)',
        }}>
          Week of Apr 7–11, 2026 ▾
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        {INSIGHTS.map(ins => (
          <InsightCard key={ins.title} {...ins} onDrill={() => onDrill(ins.title)} />
        ))}
      </div>

      {/* Summary */}
      <div style={{
        padding: '18px 20px', borderRadius: 'var(--radius)',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
          Weekly Leadership Summary
        </div>
        <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          This week: <strong style={{ color: 'var(--text-primary)' }}>Signups grew by 5%</strong>, churn remained at a 6-month low of 2.1%, and average handle time improved. Revenue pressure continues in the South region — action recommended on ad spend allocation. No PII data accessed.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)' }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)' }} />
            No sensitive data exposed
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            Generated: 2026-04-11 08:00 UTC
          </div>
        </div>
      </div>
    </div>
  )
}
