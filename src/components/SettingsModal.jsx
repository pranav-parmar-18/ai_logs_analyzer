import React, { useState, useEffect } from 'react'
import { X, Key, ExternalLink } from 'lucide-react'

const KEY = 'logcat_analyzer_api_key'

export function useApiKey() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(KEY) || '')

  function save(k) {
    setApiKey(k)
    localStorage.setItem(KEY, k)
  }

  return [apiKey, save]
}

export default function SettingsModal({ onClose }) {
  const [key, setKey] = useState(() => localStorage.getItem(KEY) || '')
  const [saved, setSaved] = useState(false)

  function save() {
    localStorage.setItem(KEY, key)
    setSaved(true)
    setTimeout(() => { setSaved(false); onClose() }, 800)
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(2px)',
      }}
    >
      <div style={{
        background: 'var(--bg-2)', border: '1px solid var(--border)',
        borderRadius: 12, padding: 24, width: 420, maxWidth: '90vw',
        animation: 'fadeIn 0.15s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Key size={16} color="var(--accent)" />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, letterSpacing: '0.04em' }}>SETTINGS</span>
          </div>
          <button className="ghost" onClick={onClose} style={{ padding: 4 }}><X size={14} /></button>
        </div>

        <div style={{ marginBottom: 8, fontSize: 12, color: 'var(--text-1)', fontWeight: 500 }}>
          Anthropic API Key
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-2)', marginBottom: 12, lineHeight: 1.6 }}>
          Required for AI analysis. Your key is stored locally in your browser and never sent to any server other than Anthropic.
        </div>

        <input
          type="password"
          placeholder="sk-ant-api03-..."
          value={key}
          onChange={e => setKey(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && save()}
          style={{ width: '100%', marginBottom: 12, fontFamily: 'var(--font-mono)' }}
        />

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="primary" onClick={save} style={{ flex: 1, justifyContent: 'center' }}>
            {saved ? '✓ Saved!' : 'Save'}
          </button>
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank" rel="noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--accent)', textDecoration: 'none' }}
          >
            Get API key <ExternalLink size={11} />
          </a>
        </div>

        <div style={{ marginTop: 16, padding: 12, background: 'var(--bg-3)', borderRadius: 6, fontSize: 11, color: 'var(--text-2)', lineHeight: 1.6 }}>
          Log parsing and filtering work fully offline without an API key.
          The AI analysis features require a key with access to claude-sonnet-4-20250514.
        </div>
      </div>
    </div>
  )
}
