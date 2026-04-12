'use client'

import { useState, useCallback, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { queryData } from '@/lib/api'
import Sidebar from '@/components/sidebar/Sidebar'
import TopBar from '@/components/ui/TopBar'
import PromptBar from '@/components/ui/PromptBar'
import ChatView from '@/components/chat/ChatView'
import InsightsFeed from '@/components/insights/InsightsFeed'

export default function Home() {
  const [sessions,    setSessions]    = useState([])
  const [activeId,    setActiveId]    = useState(null)
  const [isTyping,    setIsTyping]    = useState(false)
  const [activeTab,   setActiveTab]   = useState('chat')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [theme,       setTheme]       = useState('dark')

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
    setActiveTab('chat')
    return id
  }, [])

  const sendMessage = useCallback(async (question) => {
    let sid = activeId
    if (!sid) sid = createSession()
    setActiveTab('chat')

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
      const response = await queryData(question)
      const aiMsg = {
        id: uuidv4(), role: 'ai',
        content: response.explanation ?? response.error ?? 'No response.',
        response, timestamp: new Date(),
      }
      setSessions(prev => prev.map(s =>
        s.id === sid ? { ...s, messages: [...s.messages, aiMsg] } : s
      ))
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

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme={theme}
          onThemeToggle={toggleTheme}
        />

        {activeTab === 'chat'
          ? <ChatView messages={messages} isTyping={isTyping} onSend={sendMessage} />
          : <InsightsFeed onDrill={title => sendMessage(`Tell me more about: ${title}`)} />
        }

        <PromptBar onSend={sendMessage} disabled={isTyping} />
      </main>
    </div>
  )
}
