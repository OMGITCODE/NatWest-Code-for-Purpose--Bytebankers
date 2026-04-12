'use client'

import { useState, useCallback, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { queryData } from '@/lib/api'
import Sidebar from '@/components/sidebar/Sidebar'
import TopBar from '@/components/ui/TopBar'
import PromptBar from '@/components/ui/PromptBar'
import ChatView from '@/components/chat/ChatView'

export default function Home() {
  const [sessions,    setSessions]    = useState([])
  const [activeId,    setActiveId]    = useState(null)
  const [isTyping,       setIsTyping]       = useState(false)
  const [sidebarOpen,    setSidebarOpen]    = useState(true)
  const [chartPanelOpen, setChartPanelOpen] = useState(false)
  const [theme,          setTheme]          = useState('dark')

  /* apply theme attr to <html> */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme   = () => setTheme(t => t === 'dark' ? 'light' : 'dark')
  const toggleSidebar = () => setSidebarOpen(o => !o)

  const activeSession = sessions.find(s => s.id === activeId) ?? null
  const messages      = activeSession?.messages ?? []

  const createSession = useCallback(() => {
    const id = uuidv4()
    setSessions(prev => [{
      id, title: 'New conversation', preview: 'Ask anything...',
      icon: '💬', messages: [], createdAt: new Date(),
    }, ...prev])
    setActiveId(id)
    return id
  }, [])

  const sendMessage = useCallback(async (question) => {
    let sid = activeId
    if (!sid) sid = createSession()
    setChartPanelOpen(false)

    const userMsg = { id: uuidv4(), role: 'user', content: question, timestamp: new Date() }
    setSessions(prev => prev.map(s => {
      if (s.id !== sid) return s
      return {
        ...s,
        title:    s.messages.length === 0 ? question.slice(0, 42) : s.title,
        preview:  question.slice(0, 42),
        messages: [...s.messages, userMsg],
      }
    }))

    setIsTyping(true)
    try {
      const aiMsgId = uuidv4()
      setSessions(prev => prev.map(s => {
        if (s.id !== sid) return s
        return {
          ...s,
          chartBase64: null,
          messages: [...s.messages, { id: aiMsgId, role: 'ai', content: '', response: {}, timestamp: new Date() }]
        }
      }))

      await queryData(question, (chunk, finalData) => {
        if (chunk.chart_base64) {
          setChartPanelOpen(true)
        }
        setSessions(prev => prev.map(s => {
          if (s.id !== sid) return s
          return {
            ...s,
            chartBase64: finalData.chart_base64 ?? s.chartBase64,
            messages: s.messages.map(m => m.id === aiMsgId ? {
              ...m,
              content: finalData.explanation || finalData.error || finalData.message || chunk.message || 'Processing...',
              response: finalData
            } : m)
          }
        }))
      })
    } catch {
      setSessions(prev => prev.map(s =>
        s.id === sid ? { ...s, messages: [...s.messages, {
          id: uuidv4(), role: 'ai',
          content: 'Could not reach the backend. Is the API running?',
          timestamp: new Date(),
        }] } : s
      ))
    } finally {
      setIsTyping(false)
    }
  }, [activeId, createSession])

  const deleteSession = useCallback((id) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    if (activeId === id) setActiveId(null)
  }, [activeId])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        onSelect={id => { setActiveId(id); setActiveTab('chat') }}
        onNew={createSession}
        onDelete={deleteSession}
        open={sidebarOpen}
        onToggle={toggleSidebar}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <TopBar
            theme={theme}
            onThemeToggle={toggleTheme}
            onToggleSidebar={toggleSidebar}
            sidebarOpen={sidebarOpen}
            onToggleChart={() => setChartPanelOpen(o => !o)}
            chartOpen={chartPanelOpen}
            hasChart={!!activeSession?.chartBase64}
          />

          <ChatView messages={messages} isTyping={isTyping} onSend={sendMessage} />

          <PromptBar onSend={sendMessage} disabled={isTyping} />
        </div>

        <aside style={{
          width: 500,
          marginRight: (activeSession?.chartBase64 && chartPanelOpen) ? 0 : -500,
          borderLeft: '1px solid var(--border)', 
          padding: '1rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: 'var(--bg-mid, var(--bg-panel))',
          overflow: 'auto',
          transition: 'margin-right 0.3s cubic-bezier(0.2, 0, 0, 1)',
          flexShrink: 0
        }}>
          {activeSession?.chartBase64 && (
            <img 
              src={activeSession.chartBase64} 
              alt="Generated Chart" 
              style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} 
            />
          )}
        </aside>
      </main>
    </div>
  )
}
