'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import ChatItem from './ChatItem'

export default function Sidebar({ sessions, activeId, onSelect, onNew, onDelete, open, onToggle }) {
  return (
    <>
      {/* Sidebar panel */}
      <aside
        style={{
          width: open ? 256 : 0,
          minWidth: open ? 256 : 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: 'var(--bg-sidebar)',
          borderRight: open ? '1px solid var(--border)' : 'none',
          transition: 'width 0.22s ease, min-width 0.22s ease',
          flexShrink: 0,
        }}
      >
        {/* ── Brand image ── */}
        <div style={{
          padding: '14px 16px 10px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 9, flexShrink: 0, overflow: 'hidden',
              border: '1px solid var(--border)',
              boxShadow: '0 0 12px var(--accent-glow)',
            }}>
              <Image
                src="/IMG_0035.png"
                alt="ByteBanker"
                width={36}
                height={36}
                style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.4px', whiteSpace: 'nowrap' }}>
                ByteBanker
              </div>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginTop: 1 }}>
                Talk to Data · NatWest
              </div>
            </div>
          </div>

          {/* collapse button */}
          <button
            onClick={onToggle}
            title="Collapse sidebar"
            style={{
              width: 26, height: 26, borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text-muted)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent';     e.currentTarget.style.color = 'var(--text-muted)' }}
          >
            <PanelLeftClose size={13} />
          </button>
        </div>

        {/* ── New chat ── */}
        <button
          onClick={onNew}
          style={{
            margin: '10px 12px 6px', padding: '8px 14px',
            borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 13, fontWeight: 500, flexShrink: 0, whiteSpace: 'nowrap',
            background: 'var(--accent-dim)', border: '1px solid var(--border-accent)',
            color: 'var(--accent-bright)', transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(109,40,217,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-dim)'}
        >
          <Plus size={14} />
          New conversation
        </button>

        {/* ── Chat list ── */}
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

        {/* ── User pill ── */}
        <div style={{ padding: 12, borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '7px 10px', borderRadius: 'var(--radius-sm)',
              cursor: 'pointer', transition: 'background 0.12s',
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
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap' }}>ByteBanker Team</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>NatWest Hackathon 2026</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Floating open button when collapsed */}
      {!open && (
        <button
          onClick={onToggle}
          title="Open sidebar"
          style={{
            position: 'absolute', left: 12, top: 12, zIndex: 50,
            width: 32, height: 32, borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            color: 'var(--text-secondary)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent-bright)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
        >
          <PanelLeftOpen size={14} />
        </button>
      )}
    </>
  )
}
