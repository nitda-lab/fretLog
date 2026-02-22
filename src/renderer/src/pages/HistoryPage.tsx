import { useState, useMemo } from 'react'
import type { Song, PlayHistory } from '../../../types'

interface Props {
  songs: Song[]
  history: PlayHistory[]
}

export default function HistoryPage({ songs, history }: Props) {
  const [dateFilter, setDateFilter] = useState('')

  const songMap = useMemo(() => {
    const map = new Map<string, Song>()
    for (const s of songs) map.set(s.id, s)
    return map
  }, [songs])

  const filteredHistory = useMemo(() => {
    let result = [...history].sort((a, b) => b.playedAt - a.playedAt)

    if (dateFilter) {
      const dayStart = new Date(dateFilter)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(dateFilter)
      dayEnd.setHours(23, 59, 59, 999)
      result = result.filter(
        (h) => h.playedAt >= dayStart.getTime() && h.playedAt <= dayEnd.getTime()
      )
    }

    return result
  }, [history, dateFilter])

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    return `${y}/${m}/${day} ${hh}:${mm}`
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-800">
          演奏履歴 ({filteredHistory.length}{dateFilter ? `/${history.length}` : ''})
        </h2>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-600"
          title="演奏日で絞り込み"
        />
        {dateFilter && (
          <button
            onClick={() => setDateFilter('')}
            className="text-xs text-gray-400 hover:text-gray-600 px-2"
          >
            ✕ クリア
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🎵</p>
          <p className="text-sm">「UFretで開く」すると履歴が記録されます</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">この日の演奏履歴はありません</p>
        </div>
      ) : (
        <div className="grid gap-2">
          {filteredHistory.map((h) => {
            const song = songMap.get(h.songId)
            return (
              <div
                key={h.id}
                className="bg-white rounded-lg border border-gray-200 px-4 py-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {song ? song.title : '(削除済み)'}
                  </p>
                  {song && (
                    <p className="text-xs text-gray-500 truncate">{song.artist}</p>
                  )}
                </div>
                <span className="text-xs text-gray-400 shrink-0">{formatDate(h.playedAt)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
