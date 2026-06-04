import React, { useRef, useState } from 'react'
import { Upload, FileText, Zap } from 'lucide-react'
import { SAMPLE_LOG } from '../lib/parser'

export default function DropZone({ onLogs }) {
  const [drag, setDrag] = useState(false)
  const [pasted, setPasted] = useState('')
  const fileRef = useRef()

  function handleFile(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = e => onLogs(e.target.result)
    reader.readAsText(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDrag(false)
    handleFile(e.dataTransfer.files[0])
  }

  function handleAnalyze() {
    if (pasted.trim()) onLogs(pasted)
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, color: 'var(--text-0)', lineHeight: 1.1, marginBottom: 12 }}>
          Android Log<br />
          <span style={{ color: 'var(--accent)' }}>Analyzer</span>
        </div>
        <div style={{ color: 'var(--text-1)', fontSize: 14, lineHeight: 1.7 }}>
          Parse, filter, and AI-analyze your Android logcat output.<br />
          Works offline — your logs never leave the browser.
        </div>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current.click()}
        style={{
          border: `1.5px dashed ${drag ? 'var(--accent)' : 'var(--border-bright)'}`,
          borderRadius: 10,
          padding: '32px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: drag ? 'var(--accent-glow)' : 'var(--bg-1)',
          transition: 'all 0.2s',
          marginBottom: 16,
        }}
      >
        <input ref={fileRef} type="file" accept=".txt,.log" style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])} />
        <Upload size={28} color={drag ? 'var(--accent)' : 'var(--text-2)'} style={{ marginBottom: 12 }} />
        <div style={{ fontSize: 14, color: drag ? 'var(--accent)' : 'var(--text-1)', fontWeight: 500, marginBottom: 4 }}>
          {drag ? 'Drop it!' : 'Drop logcat file here or click to upload'}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-2)' }}>.txt, .log — any logcat format</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0', color: 'var(--text-3)', fontSize: 12 }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        or paste
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>

      <textarea
        rows={7}
        placeholder="Paste logcat output here…"
        value={pasted}
        onChange={e => setPasted(e.target.value)}
        style={{ width: '100%', resize: 'vertical', fontSize: 12, lineHeight: 1.5, fontFamily: 'var(--font-mono)', marginBottom: 12 }}
      />

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="primary" onClick={handleAnalyze} disabled={!pasted.trim()}
          style={{ flex: 1, justifyContent: 'center', opacity: pasted.trim() ? 1 : 0.4, cursor: pasted.trim() ? 'pointer' : 'not-allowed' }}>
          <FileText size={14} />
          Analyze logs
        </button>
        <button onClick={() => onLogs(SAMPLE_LOG)} style={{ gap: 6 }}>
          <Zap size={14} />
          Load sample
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 40 }}>
        {[
          { icon: '⚡', title: 'Instant parse', desc: 'All formats: threadtime, brief, tag' },
          { icon: '🔍', title: 'Smart filter', desc: 'By level, tag, PID, or free search' },
          { icon: '🤖', title: 'AI analysis', desc: 'Explain errors, crashes, perf issues' },
        ].map(f => (
          <div key={f.title} style={{
            background: 'var(--bg-1)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '16px 14px',
          }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-0)', marginBottom: 4 }}>{f.title}</div>
            <div style={{ fontSize: 11, color: 'var(--text-2)', lineHeight: 1.5 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
