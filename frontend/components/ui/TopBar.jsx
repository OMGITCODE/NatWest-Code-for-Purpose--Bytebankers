'use client'

import { Share2, BookOpen, Download, Sun, Moon } from 'lucide-react'

export default function TopBar({ activeTab, onTabChange, theme, onThemeToggle }) {
  const isDark = theme === 'dark'

  return (
    <div
      className="flex items-center gap-3 px-5 shrink-0 glass"
      style={{
        height: 50,
        borderBottom: '1px solid var(--border)',
        background: isDark ? 'rgba(8,9,13,0.85)' : 'rgba(243,244,248,0.85)',
      }}
    >
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4 }}>
        {['chat', 'insights'].map(tab => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            style={{
              padding: '4px 14px', borderRadius: 99,
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.15s',
              background: activeTab === tab ? 'var(--bg-hover)' : 'transparent',
              border: activeTab === tab
                ? '1px solid var(--border)'
                : '1px solid transparent',
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            {tab === 'chat' ? 'Chat' : 'Insights Feed'}
          </button>
        ))}
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', gap: 6, marginLeft: 'auto', alignItems: 'center' }}>

        {/* Theme toggle */}
        <button
          onClick={onThemeToggle}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{
            width: 30, height: 30, borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', background: 'var(--bg-panel)',
            color: 'var(--text-secondary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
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
          {isDark ? <Sun size={13} /> : <Moon size={13} />}
        </button>

        {/* Other actions */}
        {[Share2, BookOpen, Download].map((Icon, i) => (
          <button
            key={i}
            style={{
              width: 30, height: 30, borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)', background: 'var(--bg-panel)',
              color: 'var(--text-secondary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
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
