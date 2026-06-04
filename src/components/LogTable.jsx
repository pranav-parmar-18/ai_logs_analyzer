import React, { useMemo, useRef, useState, useEffect } from 'react'
import { LevelBadge } from './StatsBar'

const ROW_H = 26
const OVERSCAN = 20
const MAX_RENDER = 5000

const LEVEL_MSG_COLOR = {
  V: 'var(--text-2)',
  D: 'var(--lvl-d)',
  I: 'var(--text-1)',
  W: 'var(--lvl-w)',
  E: 'var(--lvl-e)',
  F: 'var(--lvl-f)',
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function HighlightText({ text, query }) {
  if (!query || !text) return <span>{text}</span>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <span style={{ color: 'inherit' }}>{text}</span>
  return (
    <span>
      {text.slice(0, idx)}
      <mark style={{ background: 'rgba(251,191,36,0.3)', color: 'var(--lvl-w)', borderRadius: 2, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </span>
  )
}

export default function LogTable({ logs, search, onRowClick }) {
  const containerRef = useRef()
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(500)
  const [selected, setSelected] = useState(null)

  const visible = useMemo(() => logs.slice(0, MAX_RENDER), [logs])
  const totalH = visible.length * ROW_H

  useEffect(() => {
    function measure() {
      if (containerRef.current) setHeight(containerRef.current.clientHeight)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_H) - OVERSCAN)
  const endIdx = Math.min(visible.length, Math.ceil((scrollTop + height) / ROW_H) + OVERSCAN)

  function handleScroll(e) { setScrollTop(e.currentTarget.scrollTop) }

  function handleClick(row) {
    setSelected(row.id)
    onRowClick && onRowClick(row)
  }

  if (!visible.length) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', fontSize: 13 }}>
        No matching log entries
      </div>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px 60px 36px 160px 1fr',
        gap: 0,
        background: 'var(--bg-2)',
        borderBottom: '1px solid var(--border)',
        padding: '0 16px',
        fontSize: 10,
        color: 'var(--text-2)',
        letterSpacing: '0.08em',
        fontWeight: 600,
        flexShrink: 0,
      }}>
        {['TIME', 'PID', 'LVL', 'TAG', 'MESSAGE'].map(h => (
          <div key={h} style={{ padding: '6px 4px' }}>{h}</div>
        ))}
      </div>

      {/* Virtual scroll body */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', position: 'relative' }}
      >
        <div style={{ height: totalH, position: 'relative' }}>
          {visible.slice(startIdx, endIdx).map((row, i) => {
            const idx = startIdx + i
            const isSelected = selected === row.id
            return (
              <div
                key={row.id}
                onClick={() => handleClick(row)}
                style={{
                  position: 'absolute',
                  top: idx * ROW_H,
                  left: 0, right: 0,
                  height: ROW_H,
                  display: 'grid',
                  gridTemplateColumns: '120px 60px 36px 160px 1fr',
                  gap: 0,
                  padding: '0 16px',
                  alignItems: 'center',
                  background: isSelected ? 'rgba(34,211,238,0.06)' : (idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)'),
                  borderLeft: isSelected ? '2px solid var(--accent)' : '2px solid transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
                onMouseOver={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-2)' }}
                onMouseOut={e => { if (!isSelected) e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}
              >
                <div style={{ fontSize: 10, color: 'var(--text-2)', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>
                  {row.time}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-2)', paddingRight: 8 }}>
                  {row.pid}
                </div>
                <div>
                  <LevelBadge level={row.level} small />
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8, paddingLeft: 4 }} title={row.tag}>
                  <HighlightText text={row.tag} query={search} />
                </div>
                <div style={{ fontSize: 11, color: LEVEL_MSG_COLOR[row.level] || 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={row.msg}>
                  <HighlightText text={row.msg} query={search} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '5px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-1)', fontSize: 11, color: 'var(--text-2)', display: 'flex', gap: 12 }}>
        <span>Showing {visible.length.toLocaleString()}{logs.length > MAX_RENDER ? ` of ${logs.length.toLocaleString()}` : ''} entries</span>
        {logs.length > MAX_RENDER && <span style={{ color: 'var(--lvl-w)' }}>Large file — showing first {MAX_RENDER.toLocaleString()} matched rows</span>}
      </div>
    </div>
  )
}
