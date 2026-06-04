import React from 'react'
import { Terminal, Github } from 'lucide-react'

export default function Header({ logCount }) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      background: 'linear-gradient(180deg, var(--bg-1) 0%, var(--bg-0) 100%)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 56,
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32,
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: logCount > 0 ? 'glow 3s ease-in-out infinite' : 'none',
        }}>
          <Terminal size={16} color="var(--accent)" />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, letterSpacing: '0.02em', color: 'var(--text-0)' }}>
            LOGCAT
          </div>
          <div style={{ fontSize: 9, color: 'var(--accent)', letterSpacing: '0.12em', marginTop: -2, fontWeight: 500 }}>
            ANALYZER
          </div>
        </div>
        {logCount > 0 && (
          <div style={{
            marginLeft: 8,
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent)',
            borderRadius: 20,
            padding: '2px 10px',
            fontSize: 11,
            color: 'var(--accent)',
            fontWeight: 500,
          }}>
            {logCount.toLocaleString()} lines
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ fontSize: 11, color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', display: 'inline-block', animation: 'pulse 2s infinite' }} />
          AI-powered
        </div>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          style={{ color: 'var(--text-2)', display: 'flex', alignItems: 'center', padding: 6, borderRadius: 6, transition: 'color 0.15s' }}
          onMouseOver={e => e.currentTarget.style.color = 'var(--text-0)'}
          onMouseOut={e => e.currentTarget.style.color = 'var(--text-2)'}
        >
          <Github size={16} />
        </a>
      </div>
    </header>
  )
}
