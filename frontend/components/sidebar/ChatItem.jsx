'use client'

import { useState } from 'react'
import { Share2, Trash2 } from 'lucide-react'

export default function ChatItem({ session, active, onClick, onDelete }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '7px 10px', borderRadius: 'var(--radius-sm)',
        cursor: 'pointer', transition: 'background 0.12s',
        borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
        background: active ? 'var(--bg-active)' : hovered ? 'var(--bg-hover)' : 'transparent',
        paddingLeft: active ? 8 : 10,
      }}
    >
      {/* Icon */}
      <div style={{
        width: 27, height: 27, borderRadius: 7, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, background: 'var(--bg-panel)', border: '1px solid var(--border)',
      }}>
        {session.icon}
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {session.title}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
          {session.preview}
        </div>
      </div>

      {/* Actions */}
      {hovered && (
        <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
          <IconBtn onClick={e => e.stopPropagation()} hoverColor="var(--accent-bright)">
            <Share2 size={11} />
          </IconBtn>
          <IconBtn onClick={e => { e.stopPropagation(); onDelete() }} hoverColor="var(--red)">
            <Trash2 size={11} />
          </IconBtn>
        </div>
      )}
    </div>
  )
}

function IconBtn({ children, onClick, hoverColor }) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 22, height: 22, borderRadius: 5, border: 'none',
        background: 'transparent', cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: hov ? hoverColor : 'var(--text-muted)',
        transition: 'color 0.12s',
      }}
    >
      {children}
    </button>
  )
}
