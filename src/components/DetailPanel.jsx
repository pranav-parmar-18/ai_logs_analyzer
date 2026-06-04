import React from 'react'
import { X, Copy, CheckCheck } from 'lucide-react'
import { LevelBadge, } from './StatsBar'
import { LEVEL_LABELS } from '../lib/parser'
import { useState } from 'react'

export default function DetailPanel({ row, onClose }) {
  const [copied, setCopied] = useState(false)

  if (!row) return null

  function copyRaw() {
    navigator.clipboard.writeText(row.raw).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  const fields = [
    { label: 'Level', value: <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><LevelBadge level={row.level} /> {LEVEL_LABELS[row.level]}</span> },
    { label: 'Time', value: row.time || '—' },
    { label: 'PID', value: row.pid || '—' },
    { label: 'TID', value: row.tid || '—' },
    { label: 'Tag', value: row.tag },
  ]

  return (
    <div style={{
      width: 340,
      flexShrink: 0,
      background: 'var(--bg-1)',
      borderLeft: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      animation: 'fadeIn 0.15s ease',
    }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-0)', fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}>
          LOG DETAIL
        </div>
        <button className="ghost" onClick={onClose} style={{ padding: 4 }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20 }}>
          <tbody>
            {fields.map(f => (
              <tr key={f.label}>
                <td style={{ padding: '5px 0', fontSize: 11, color: 'var(--text-2)', width: 60, verticalAlign: 'top', paddingRight: 12 }}>
                  {f.label}
                </td>
                <td style={{ padding: '5px 0', fontSize: 12, color: 'var(--text-0)', fontFamily: 'var(--font-mono)' }}>
                  {f.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Message</span>
        </div>
        <div style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--border)',
          borderRadius: 6,
          padding: '10px 12px',
          fontSize: 12,
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-0)',
          lineHeight: 1.6,
          wordBreak: 'break-all',
          whiteSpace: 'pre-wrap',
          marginBottom: 16,
        }}>
          {row.msg}
        </div>

        <div style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Raw line</span>
        </div>
        <div style={{
          background: 'var(--bg-0)',
          border: '1px solid var(--border)',
          borderRadius: 6,
          padding: '10px 12px',
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-2)',
          lineHeight: 1.5,
          wordBreak: 'break-all',
          whiteSpace: 'pre-wrap',
          marginBottom: 8,
        }}>
          {row.raw}
        </div>

        <button onClick={copyRaw} style={{ width: '100%', justifyContent: 'center', fontSize: 11 }}>
          {copied ? <><CheckCheck size={12} color="var(--lvl-i)" /> Copied!</> : <><Copy size={12} /> Copy raw line</>}
        </button>
      </div>
    </div>
  )
}
