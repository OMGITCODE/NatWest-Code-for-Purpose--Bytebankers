'use client'

import { useState } from 'react'
import { ShieldCheck, ChevronDown } from 'lucide-react'

const CONFIDENCE_STYLE = {
  High:   { bg: 'rgba(22,163,74,0.15)',  color: 'var(--green)' },
  Medium: { bg: 'rgba(217,119,6,0.15)',  color: 'var(--amber)' },
  Low:    { bg: 'rgba(220,38,38,0.15)',  color: 'var(--red)'   },
}

// Column names that identify a person. Checked against the result's columns
// rather than assuming no personal data was returned.
const PII_PATTERN = /(full_name|first_name|last_name|^name$|email|phone|address|postcode|date_of_birth|dob)/i

export default function EvidenceDrawer({ response }) {
  const [open, setOpen] = useState(false)
  const piiColumns = (response.columns ?? []).filter(col => PII_PATTERN.test(col))

  return (
    <div style={{ marginTop: 12, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', overflow: 'hidden' }}>

      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 7,
          padding: '8px 14px', background: 'var(--bg-panel)',
          borderBottom: open ? '1px solid var(--border)' : 'none',
          color: open ? 'var(--accent-bright)' : 'var(--text-secondary)',
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
          transition: 'color 0.15s',
        }}
      >
        <ShieldCheck size={12} />
        Why should I trust this?
        <span style={{
          marginLeft: 4, fontSize: 10, fontWeight: 700,
          padding: '2px 7px', borderRadius: 4,
          background: 'var(--accent-dim)', color: 'var(--accent-bright)',
        }}>
          verified
        </span>
        <ChevronDown
          size={12}
          style={{ marginLeft: 'auto', transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
        />
      </button>

      {/* Body */}
      {open && (
        <div style={{ padding: 14, background: 'var(--bg-card)', display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* SQL */}
          {response.sql && (
            <div>
              <Label>Generated SQL</Label>
              <pre style={{
                fontSize: 11.5, color: '#a78bfa', background: 'var(--bg-base)',
                padding: '10px 12px', borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)', overflowX: 'auto',
                lineHeight: 1.65, whiteSpace: 'pre',
              }}>
                {response.sql}
              </pre>
            </div>
          )}

          {/* Confidence */}
          {response.confidence && (
            <div>
              <Label>Confidence</Label>
              <Tag style={CONFIDENCE_STYLE[response.confidence] ?? {}}>
                {response.confidence}
              </Tag>
            </div>
          )}

          {/* Columns */}
          {response.columns?.length > 0 && (
            <div>
              <Label>Columns accessed</Label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {response.columns.map(col => <Tag key={col}>{col}</Tag>)}
                {response.row_count !== undefined && (
                  <Tag>{response.row_count} rows</Tag>
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)' }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: piiColumns.length ? 'var(--amber)' : 'var(--green)' }} />
            {piiColumns.length
              ? `Result includes personal data: ${piiColumns.join(', ')}`
              : 'No personal-data columns in this result'}
          </div>
        </div>
      )}
    </div>
  )
}

function Label({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 7 }}>
      {children}
    </div>
  )
}

function Tag({ children, style = {} }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 5,
      background: style.bg ?? 'var(--bg-hover)',
      color: style.color ?? 'var(--text-secondary)',
      border: '1px solid var(--border)',
      fontFamily: 'monospace',
      ...style,
    }}>
      {children}
    </span>
  )
}
