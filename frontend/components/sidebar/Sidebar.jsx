'use client'

import { Plus } from 'lucide-react'
import ChatItem from './ChatItem'

export default function Sidebar({ sessions, activeId, onSelect, onNew, onDelete }) {
  return (
    <aside style={{
      width: 256, minWidth: 256, display: 'flex', flexDirection: 'column',
      overflow: 'hidden', background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
    }}>

      {/* Logo */}
      <div style={{ padding: '18px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, background: 'linear-gradient(135deg, #6d28d9, #9333ea)',
            boxShadow: '0 0 14px rgba(109,40,217,0.35)',
          }}>
            ⬡
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.4px' }}>ByteBanker</div>
            <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 1 }}>
              Talk to Data · NatWest
            </div>
          </div>
        </div>
      </div>

      {/* New chat */}
      <button
        onClick={onNew}
        style={{
          margin: '10px 12px 6px', padding: '8px 14px',
          borderRadius: 'var(--radius-sm)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
          fontSize: 13, fontWeight: 500, flexShrink: 0,
          background: 'var(--accent-dim)', border: '1px solid var(--border-accent)',
          color: 'var(--accent-bright)', transition: 'all 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(109,40,217,0.18)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-dim)'}
      >
        <Plus size={14} />
        New conversation
      </button>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
        {sessions.length === 0 && (
          <div style={{ fontSize: 12, textAlign: 'center', marginTop: 24, color: 'var(--text-muted)' }}>
            No conversations yet
          </div>
        )}
        {sessions.map(s => (
          <ChatItem
            key={s.id}
            session={s}
            active={s.id === activeId}
            onClick={() => onSelect(s.id)}
            onDelete={() => onDelete(s.id)}
          />
        ))}
      </div>

      {/* User */}
      <div style={{ padding: 12, borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '7px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
          transition: 'background 0.12s',
        }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{
            width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: '#fff',
            background: 'linear-gradient(135deg, #6d28d9, #be185d)',
          }}>
            BC
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>ByteBanker Team</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NatWest Hackathon 2026</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
