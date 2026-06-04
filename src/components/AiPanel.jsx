import React, { useState, useRef, useEffect } from 'react'
import { Bot, Send, Loader, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'

const QUICK_ACTIONS = [
  { id: 'summary', label: 'Summarize issues', prompt: 'Summarize the key issues, warnings, and notable events. Use concise bullet points.' },
  { id: 'errors', label: 'Explain errors', prompt: 'Explain each error (E and F level) in detail. What caused them and how to fix them?' },
  { id: 'crashes', label: 'Analyze crashes', prompt: 'Find and analyze any crashes or fatal exceptions. Include root cause analysis from stack traces.' },
  { id: 'perf', label: 'Performance', prompt: 'Analyze for performance issues: dropped frames, high memory, slow GC, thread blocking. Give specific recommendations.' },
  { id: 'timeline', label: 'Event timeline', prompt: 'Create a timeline of key events in chronological order. Focus on errors, warnings, and important state changes.' },
]

async function callClaude(systemPrompt, userMsg, onChunk) {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      stream: false,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMsg }],
    }),
  })
  if (!resp.ok) throw new Error(`API error ${resp.status}`)
  const data = await resp.json()
  return data.content?.map(b => b.text || '').join('') || ''
}

export default function AiPanel({ logs, stats }) {
  const [open, setOpen] = useState(true)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const logContext = logs.slice(0, 300).map(r => r.raw).join('\n')
  const systemPrompt = `You are an expert Android developer analyzing logcat output.
Be concise, technical, and actionable. Format your responses with clear sections.
Use bullet points for lists. Be direct — no unnecessary preamble.
Log stats: ${stats.total} total lines, ${stats.counts.E || 0} errors, ${stats.counts.F || 0} fatals, ${stats.counts.W || 0} warnings.`

  async function sendMessage(content) {
    if (!content.trim() || loading) return
    const userMsg = { role: 'user', content }
    setMessages(m => [...m, userMsg])
    setInput('')
    setLoading(true)
    try {
      const fullPrompt = `${content}\n\n---\nLogcat (up to 300 lines):\n${logContext}`
      const reply = await callClaude(systemPrompt, fullPrompt)
      setMessages(m => [...m, { role: 'assistant', content: reply }])
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', content: `Error: ${e.message}. Check your API key in settings.`, isError: true }])
    }
    setLoading(false)
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <div style={{
      borderTop: '1px solid var(--border)',
      background: 'var(--bg-1)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      maxHeight: open ? 360 : 44,
      transition: 'max-height 0.25s ease',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          padding: '10px 20px',
          display: 'flex', alignItems: 'center', gap: 8,
          cursor: 'pointer', borderBottom: open ? '1px solid var(--border)' : 'none',
          flexShrink: 0,
        }}
      >
        <Sparkles size={14} color="var(--accent)" />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-0)', fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}>AI ANALYSIS</span>
        {loading && <Loader size={12} color="var(--accent)" style={{ animation: 'pulse 1s infinite', marginLeft: 4 }} />}
        <div style={{ marginLeft: 'auto', color: 'var(--text-2)' }}>
          {open ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </div>
      </div>

      {open && (
        <>
          {/* Quick actions */}
          {messages.length === 0 && (
            <div style={{ padding: '12px 16px', display: 'flex', gap: 6, flexWrap: 'wrap', borderBottom: '1px solid var(--border)' }}>
              {QUICK_ACTIONS.map(a => (
                <button
                  key={a.id}
                  onClick={() => sendMessage(a.prompt)}
                  disabled={loading}
                  style={{ fontSize: 11, opacity: loading ? 0.5 : 1 }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.length === 0 && (
              <div style={{ fontSize: 12, color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={16} color="var(--text-2)" />
                Ask anything about these logs, or use a quick action above.
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 4, flexShrink: 0,
                  background: msg.role === 'user' ? 'var(--bg-4)' : 'var(--accent-dim)',
                  border: `1px solid ${msg.role === 'user' ? 'var(--border)' : 'var(--accent)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, color: msg.role === 'user' ? 'var(--text-1)' : 'var(--accent)', fontWeight: 600,
                }}>
                  {msg.role === 'user' ? 'U' : 'AI'}
                </div>
                <div style={{
                  fontSize: 12, color: msg.isError ? 'var(--lvl-e)' : 'var(--text-0)',
                  lineHeight: 1.65, whiteSpace: 'pre-wrap', flex: 1,
                  fontFamily: msg.role === 'assistant' ? 'var(--font-mono)' : 'var(--font-mono)',
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ width: 22, height: 22, borderRadius: 4, background: 'var(--accent-dim)', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--accent)', fontWeight: 600 }}>AI</div>
                <div style={{ fontSize: 12, color: 'var(--text-2)', animation: 'pulse 1s infinite' }}>Analyzing…</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, flexShrink: 0 }}>
            <input
              type="text"
              placeholder="Ask about the logs…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
              style={{ flex: 1 }}
            />
            <button className="primary" onClick={() => sendMessage(input)} disabled={loading || !input.trim()} style={{ opacity: (loading || !input.trim()) ? 0.4 : 1 }}>
              <Send size={13} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
