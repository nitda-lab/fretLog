import { useState, useEffect, useCallback } from 'react'
import type { Song, VocalRangeData, PlayHistory } from '../../types'
import SongListPage from './pages/SongListPage'
import VocalRangePage from './pages/VocalRangePage'
import HistoryPage from './pages/HistoryPage'

type Tab = 'songs' | 'history' | 'vocal_range'

export default function App() {
  const [tab, setTab] = useState<Tab>('songs')
  const [songs, setSongs] = useState<Song[]>([])
  const [vocalRange, setVocalRange] = useState<VocalRangeData | null>(null)
  const [history, setHistory] = useState<PlayHistory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      window.electronAPI.getSongs(),
      window.electronAPI.getVocalRange(),
      window.electronAPI.getHistory()
    ]).then(([s, v, h]) => {
      setSongs(s)
      setVocalRange(v)
      setHistory(h)
      setLoading(false)
    })
  }, [])

  const handleAdd = useCallback(async (song: Song) => {
    const saved = await window.electronAPI.addSong(song)
    setSongs((prev) => [...prev, saved])
  }, [])

  const handleUpdate = useCallback(async (id: string, updates: Partial<Song>) => {
    const updated = await window.electronAPI.updateSong(id, updates)
    if (updated) {
      setSongs((prev) => prev.map((s) => (s.id === id ? updated : s)))
    }
  }, [])

  const handleDelete = useCallback(async (id: string) => {
    await window.electronAPI.deleteSong(id)
    setSongs((prev) => prev.filter((s) => s.id !== id))
    setHistory((prev) => prev.filter((h) => h.songId !== id))
  }, [])

  const handleRecordPlay = useCallback(async (songId: string) => {
    const updated = await window.electronAPI.recordPlay(songId)
    if (updated) {
      setSongs((prev) => prev.map((s) => (s.id === songId ? updated : s)))
    }
    const h = await window.electronAPI.getHistory()
    setHistory(h)
  }, [])

  const handleRecalculate = useCallback(async () => {
    const result = await window.electronAPI.calculateVocalRange()
    setVocalRange(result)
  }, [])

  const vocalRangeReady = vocalRange !== null

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-400">
        <p>読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shrink-0">
        <span className="text-xl">🎸</span>
        <h1 className="font-bold text-gray-800">FretLog</h1>
        {vocalRangeReady && (
          <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
            音域設定済み
          </span>
        )}
      </header>

      {/* Tabs */}
      <nav className="bg-white border-b border-gray-200 flex shrink-0">
        {(
          [
            { id: 'songs', label: '🎸 曲一覧', count: songs.length },
            { id: 'history', label: '📋 履歴', count: null },
            { id: 'vocal_range', label: '🎤 音域設定', count: null }
          ] as { id: Tab; label: string; count: number | null }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.count !== null && (
              <span
                className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                  tab === t.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {tab === 'songs' && (
          <SongListPage
            songs={songs}
            vocalRangeReady={vocalRangeReady}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onAdd={handleAdd}
            onRecordPlay={handleRecordPlay}
          />
        )}
        {tab === 'history' && (
          <HistoryPage songs={songs} history={history} />
        )}
        {tab === 'vocal_range' && (
          <VocalRangePage
            songs={songs}
            vocalRange={vocalRange}
            onUpdate={handleUpdate}
            onRecalculate={handleRecalculate}
            onAdd={handleAdd}
          />
        )}
      </main>
    </div>
  )
}
