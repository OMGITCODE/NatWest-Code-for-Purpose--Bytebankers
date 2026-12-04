'use client'

import { useState } from 'react'
import KpiRow from './KpiRow'
import EvidenceDrawer from './EvidenceDrawer'
import { Avatar, Sender } from './TypingIndicator'

function deriveKpis(response) {
  const { data, columns, row_count } = response
  if (!data?.length || !columns?.length) return []
  // Tiles show the first row's numbers, which only summarises the answer when it
  // is a single row (a total, an average). For lists, the table and chart do that.
  if ((row_count ?? data.length) !== 1) return []
  const numCols = columns.filter(c => typeof data[0][c] === 'number')
  return numCols.slice(0, 3).map(col => ({
    label: col,
    value: String(data[0][col]),
    trend: 'neutral',
  }))
}

export default function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false)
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
          {r?.error && (
            <p style={{ color: 'var(--red)' }}>❌ {r.error}</p>
          )}

          {/* Content / Progress */}
          {r?.explanation ? (
            <p>{r.explanation}</p>
          ) : !r?.error && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: r?.success === undefined ? 'var(--text-muted)' : 'inherit' }}>
                {message.content || 'Processing...'}
              </span>
              {r?.success === undefined && (
                <div style={{ display: 'inline-flex', gap: 4, opacity: 0.8 }}>
                  <div className="dot" />
                  <div className="dot" />
                  <div className="dot" />
                </div>
              )}
            </div>
          )}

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

          {/* Evidence: SQL that ran, confidence, columns, row count */}
          {r?.success && r.sql && <EvidenceDrawer response={r} />}

          {/* Actions */}
          {r?.success && (
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const copyText = typeof window !== 'undefined' ? (r?.explanation || message.content) : ''
                  if (copyText && navigator.clipboard) {
                    navigator.clipboard.writeText(copyText)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  }
                }}
                style={{
                  fontSize: 11, padding: '3px 10px', borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)', background: 'var(--bg-panel)',
                  color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
