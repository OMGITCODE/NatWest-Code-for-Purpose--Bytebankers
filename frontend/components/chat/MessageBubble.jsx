import EvidenceDrawer from './EvidenceDrawer'
import KpiRow from './KpiRow'
import { Avatar, Sender } from './TypingIndicator'

function deriveKpis(response) {
  const { data, columns } = response
  if (!data?.length || !columns?.length) return []
  const numCols = columns.filter(c => typeof data[0][c] === 'number')
  return numCols.slice(0, 3).map(col => ({
    label: col,
    value: String(data[0][col]),
    trend: 'neutral',
  }))
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'row-reverse', gap: 10, marginBottom: 20 }}>
        <Avatar user />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <Sender>You</Sender>
          <div style={{
            padding: '10px 14px', fontSize: 14, lineHeight: 1.65,
            borderRadius: '10px 4px 10px 10px', maxWidth: '82%',
            background: 'var(--bg-active)',
            border: '1px solid rgba(109,40,217,0.2)',
            color: 'var(--text-primary)',
          }}>
            {message.content}
          </div>
        </div>
      </div>
    )
  }

  const r = message.response
  const kpis = r?.success ? deriveKpis(r) : []
  const showTable = r?.success && r.data?.length > 0 && r.data.length <= 12

  return (
    <div className="animate-fade-up" style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
      <Avatar />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Sender />
        <div style={{
          padding: '12px 16px', fontSize: 14, lineHeight: 1.65,
          borderRadius: '4px 10px 10px 10px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          maxWidth: '92%',
        }}>

          {/* Error */}
          {r && !r.success && (
            <p style={{ color: 'var(--red)' }}>❌ {r.error}</p>
          )}

          {/* Explanation */}
          {r?.explanation && <p>{r.explanation}</p>}

          {/* Plain fallback */}
          {!r && <p>{message.content}</p>}

          {/* KPIs */}
          {kpis.length > 0 && <KpiRow cards={kpis} />}

          {/* Data table */}
          {showTable && (
            <div style={{ marginTop: 12, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr>
                    {r.columns.map(col => (
                      <th key={col} style={{
                        textAlign: 'left', padding: '6px 10px',
                        borderBottom: '1px solid var(--border)',
                        color: 'var(--text-muted)', fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10,
                      }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.data.map((row, i) => (
                    <tr key={i}>
                      {r.columns.map(col => (
                        <td key={col} style={{
                          padding: '6px 10px',
                          borderBottom: '1px solid var(--border)',
                          color: 'var(--text-secondary)',
                        }}>
                          {String(row[col] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Evidence */}
          {r?.success && <EvidenceDrawer response={r} />}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
            {['👍', '👎', '📋 Copy'].map(label => (
              <button key={label} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)', background: 'var(--bg-panel)',
                color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
