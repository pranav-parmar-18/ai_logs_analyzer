import React, { useState, useMemo, useCallback } from 'react'
import { Settings } from 'lucide-react'
import Header from './components/Header'
import DropZone from './components/DropZone'
import StatsBar from './components/StatsBar'
import Toolbar from './components/Toolbar'
import LogTable from './components/LogTable'
import DetailPanel from './components/DetailPanel'
import AiPanel from './components/AiPanel'
import SettingsModal from './components/SettingsModal'
import { parseLogs, getStats, filterLogs, LEVELS } from './lib/parser'

export default function App() {
  const [rawLogs, setRawLogs] = useState(null)
  const [activeLevels, setActiveLevels] = useState(new Set(LEVELS))
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState(null)
  const [selectedRow, setSelectedRow] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  const parsedLogs = useMemo(() => {
    if (!rawLogs) return []
    return parseLogs(rawLogs)
  }, [rawLogs])

  const stats = useMemo(() => {
    if (!parsedLogs.length) return null
    return getStats(parsedLogs)
  }, [parsedLogs])

  const filteredLogs = useMemo(() => {
    if (!parsedLogs.length) return []
    return filterLogs(parsedLogs, { levels: activeLevels, search, tagFilter, pidFilter: null })
  }, [parsedLogs, activeLevels, search, tagFilter])

  function handleLogs(text) {
    setRawLogs(text)
    setActiveLevels(new Set(LEVELS))
    setSearch('')
    setTagFilter(null)
    setSelectedRow(null)
  }

  function handleReset() {
    setRawLogs(null)
    setSelectedRow(null)
  }

  function toggleLevel(level) {
    setActiveLevels(prev => {
      const next = new Set(prev)
      next.has(level) ? next.delete(level) : next.add(level)
      return next
    })
  }

  const hasLogs = parsedLogs.length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Header logCount={hasLogs ? filteredLogs.length : 0} />

      {/* Settings button overlay */}
      <div style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 50 }}>
        <button
          onClick={() => setShowSettings(true)}
          style={{ width: 40, height: 40, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title="Settings"
        >
          <Settings size={16} />
        </button>
      </div>

      {!hasLogs ? (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <DropZone onLogs={handleLogs} />
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <StatsBar stats={stats} activeLevels={activeLevels} onToggleLevel={toggleLevel} />
          <Toolbar
            search={search} onSearch={setSearch}
            tagFilter={tagFilter} onTagFilter={setTagFilter}
            stats={stats}
            onReset={handleReset}
          />
          <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
              <LogTable
                logs={filteredLogs}
                search={search}
                onRowClick={setSelectedRow}
              />
              <AiPanel logs={filteredLogs} stats={stats} />
            </div>
            <DetailPanel row={selectedRow} onClose={() => setSelectedRow(null)} />
          </div>
        </div>
      )}

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  )
}
