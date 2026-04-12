'use client'

import { Share2, BookOpen, Download } from 'lucide-react'

export default function TopBar({ activeTab, onTabChange }) {
  return (
    <div
      className="flex items-center gap-3 px-5 shrink-0 glass"
      style={{
        height: 50,
        borderBottom: '1px solid var(--border)',
        background: 'rgba(8,9,13,0.85)',
      }}
    >
      <div className="flex gap-1">
        {['chat', 'insights'].map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            style={{
              padding: '4px 14px',
              borderRadius: 99,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
              background: activeTab === tab ? 'var(--bg-hover)' : 'transparent',
              border: activeTab === tab
                ? '1px solid rgba(255,255,255,0.1)'
                : '1px solid transparent',
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            {tab === 'chat' ? 'Chat' : 'Insights Feed'}
          </button>
        ))}
      </div>

      <div className="flex gap-1.5 ml-auto">
        {[Share2, BookOpen, Download].map((Icon, i) => (
          <button
            key={i}
            style={{
              width: 30,
              height: 30,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              background: 'var(--bg-panel)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--border-accent)'
              e.currentTarget.style.color = 'var(--accent-bright)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            <Icon size={13} />
          </button>
        ))}
      </div>
    </div>
  )
}
