import React from 'react'
import { LEVELS, LEVEL_LABELS } from '../lib/parser'

const LEVEL_COLORS = {
  V: 'var(--lvl-v)',
  D: 'var(--lvl-d)',
  I: 'var(--lvl-i)',
  W: 'var(--lvl-w)',
  E: 'var(--lvl-e)',
  F: 'var(--lvl-f)',
}

const LEVEL_BG = {
  V: 'var(--lvl-v-bg)',
  D: 'var(--lvl-d-bg)',
  I: 'var(--lvl-i-bg)',
  W: 'var(--lvl-w-bg)',
  E: 'var(--lvl-e-bg)',
  F: 'var(--lvl-f-bg)',
}

export function LevelBadge({ level, small }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      background: LEVEL_BG[level],
      color: LEVEL_COLORS[level],
      borderRadius: 4,
      fontWeight: 600,
      fontSize: small ? 10 : 11,
      padding: small ? '1px 5px' : '2px 7px',
      letterSpacing: '0.04em',
      fontFamily: 'var(--font-mono)',
      minWidth: small ? 18 : 22,
    }}>
      {level}
    </span>
  )
}

export default function StatsBar({ stats, activeLevels, onToggleLevel }) {
  if (!stats) return null

  return (
    <div style={{
      borderBottom: '1px solid var(--border)',
      background: 'var(--bg-1)',
      padding: '10px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-2)', marginRight: 4 }}>
        {stats.total.toLocaleString()} lines
      </div>
      <div style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 6px' }} />

      {LEVELS.map(l => {
        const count = stats.counts[l] || 0
        const active = activeLevels.has(l)
        return (
          <button
            key={l}
            onClick={() => onToggleLevel(l)}
            title={LEVEL_LABELS[l]}
            style={{
              background: active ? LEVEL_BG[l] : 'transparent',
              border: `1px solid ${active ? LEVEL_COLORS[l] : 'var(--border)'}`,
              borderRadius: 6,
              padding: '3px 10px',
              display: 'flex', alignItems: 'center', gap: 6,
              opacity: count === 0 ? 0.35 : 1,
              cursor: count === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 600, color: active ? LEVEL_COLORS[l] : 'var(--text-2)', letterSpacing: '0.05em' }}>
              {l}
            </span>
            <span style={{ fontSize: 11, color: active ? LEVEL_COLORS[l] : 'var(--text-2)' }}>
              {count.toLocaleString()}
            </span>
          </button>
        )
      })}

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-2)' }}>
        {stats.firstTime && (
          <span>{stats.firstTime} — {stats.lastTime}</span>
        )}
        <span style={{ color: 'var(--text-3)' }}>|</span>
        <span>{stats.pidCount} PID{stats.pidCount !== 1 ? 's' : ''}</span>
      </div>
    </div>
  )
}
