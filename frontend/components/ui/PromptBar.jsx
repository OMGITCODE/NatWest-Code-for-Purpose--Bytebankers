'use client'

import { useRef, useState } from 'react'
import { Send, Paperclip } from 'lucide-react'

const QUICK = [
  { label: '📉 Revenue drop',    q: 'Why did revenue drop last month?' },
  { label: '🗺️ Compare regions', q: 'Compare North vs South region' },
  { label: '📋 Weekly summary',  q: 'Give me a weekly summary of metrics' },
]

export default function PromptBar({ onSend, disabled }) {
  const [value, setValue] = useState('')
  const ref = useRef(null)

  const send = () => {
    const v = value.trim()
    if (!v || disabled) return
    onSend(v)
    setValue('')
    if (ref.current) ref.current.style.height = 'auto'
  }

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const onInput = (e) => {
    setValue(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  const canSend = value.trim() && !disabled

  return (
    <div
      className="shrink-0 px-5 py-3 glass"
      style={{ borderTop: '1px solid var(--border)', background: 'rgba(8,9,13,0.9)' }}
    >
      <div style={{ maxWidth: 680, margin: '0 auto' }}>

        {/* Input row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 'var(--radius)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            transition: 'border-color 0.15s',
          }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
          onBlurCapture={e  => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <button
            style={{
              width: 30, height: 30, borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)', background: 'var(--bg-hover)',
              color: 'var(--text-secondary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
            }}
          >
            <Paperclip size={13} />
          </button>

          <textarea
            ref={ref}
            value={value}
            onChange={onInput}
            onKeyDown={onKey}
            placeholder="Ask anything about your data..."
            rows={1}
            disabled={disabled}
            style={{
              flex: 1, resize: 'none', outline: 'none', border: 'none',
              background: 'transparent', color: 'var(--text-primary)',
              fontSize: 14, lineHeight: 1.6, padding: '2px 0',
              minHeight: 24, maxHeight: 120,
            }}
          />

          <button
            onClick={send}
            disabled={!canSend}
            style={{
              width: 32, height: 32, borderRadius: 'var(--radius-sm)',
              border: 'none', flexShrink: 0, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              background: canSend ? 'var(--accent)' : 'var(--bg-hover)',
              color: canSend ? '#fff' : 'var(--text-muted)',
              cursor: canSend ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s',
              boxShadow: canSend ? '0 0 14px var(--accent-glow)' : 'none',
            }}
          >
            <Send size={13} />
          </button>
        </div>

        {/* Footer row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {QUICK.map(p => (
              <button
                key={p.q}
                onClick={() => onSend(p.q)}
                disabled={disabled}
                style={{
                  fontSize: 11, padding: '3px 10px', borderRadius: 99,
                  border: '1px solid var(--border)', background: 'transparent',
                  color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--border-accent)'
                  e.currentTarget.style.color = 'var(--accent-bright)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.color = 'var(--text-muted)'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)' }} />
            No PII exposed
          </div>
        </div>
      </div>
    </div>
  )
}
