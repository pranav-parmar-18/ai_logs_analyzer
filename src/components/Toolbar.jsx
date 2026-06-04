import React, { useState } from 'react'
import { Search, X, ChevronDown, Upload } from 'lucide-react'

export default function Toolbar({ search, onSearch, tagFilter, onTagFilter, stats, onReset }) {
  const [tagOpen, setTagOpen] = useState(false)

  return (
    <div style={{
      background: 'var(--bg-1)',
      borderBottom: '1px solid var(--border)',
      padding: '8px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    }}>
      {/* Search */}
      <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 160 }}>
        <Search size={13} color="var(--text-2)" style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          type="text"
          placeholder="Search message, tag, PID…"
          value={search}
          onChange={e => onSearch(e.target.value)}
          style={{ width: '100%', paddingLeft: 28 }}
        />
        {search && (
          <button onClick={() => onSearch('')} className="ghost" style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 3 }}>
            <X size={12} />
          </button>
        )}
      </div>

      {/* Tag filter dropdown */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setTagOpen(o => !o)}
          style={{
            background: tagFilter ? 'var(--accent-dim)' : 'var(--bg-2)',
            border: `1px solid ${tagFilter ? 'var(--accent)' : 'var(--border)'}`,
            color: tagFilter ? 'var(--accent)' : 'var(--text-1)',
            minWidth: 120,
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 11 }}>{tagFilter || 'All tags'}</span>
          <ChevronDown size={12} />
        </button>

        {tagOpen && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, marginTop: 4,
            background: 'var(--bg-2)', border: '1px solid var(--border)',
            borderRadius: 8, padding: 6, minWidth: 200,
            maxHeight: 300, overflowY: 'auto', zIndex: 200,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}>
            <div
              onClick={() => { onTagFilter(null); setTagOpen(false) }}
              style={{
                padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 12,
                color: !tagFilter ? 'var(--accent)' : 'var(--text-1)',
                background: !tagFilter ? 'var(--accent-dim)' : 'transparent',
                marginBottom: 2,
              }}
            >
              All tags
            </div>
            {stats.topTags.map(({ tag, count }) => (
              <div
                key={tag}
                onClick={() => { onTagFilter(tag); setTagOpen(false) }}
                style={{
                  padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 12,
                  color: tagFilter === tag ? 'var(--accent)' : 'var(--text-1)',
                  background: tagFilter === tag ? 'var(--accent-dim)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 8,
                }}
                onMouseOver={e => { if (tagFilter !== tag) e.currentTarget.style.background = 'var(--bg-3)' }}
                onMouseOut={e => { if (tagFilter !== tag) e.currentTarget.style.background = 'transparent' }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tag}</span>
                <span style={{ fontSize: 10, color: 'var(--text-2)', flexShrink: 0 }}>{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {tagFilter && (
        <button onClick={() => onTagFilter(null)} className="ghost" style={{ color: 'var(--accent)', fontSize: 11 }}>
          <X size={12} /> clear tag
        </button>
      )}

      <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
        <button onClick={onReset} style={{ fontSize: 11, color: 'var(--text-2)' }}>
          <Upload size={12} />
          New file
        </button>
      </div>
    </div>
  )
}
