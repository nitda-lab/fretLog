import { useState, useEffect } from 'react'
import type { Song, CapoSuggestions } from '../../../types'
import { noteDisplayName } from '../utils/musicTheory'
import CapoSuggestion from './CapoSuggestion'

interface Props {
  song: Song
  vocalRangeReady: boolean
  onUpdate: (id: string, updates: Partial<Song>) => void
  onDelete: (id: string) => void
  onRecordPlay: (songId: string) => void
}

export default function SongCard({ song, vocalRangeReady, onUpdate, onDelete, onRecordPlay }: Props) {
  const [suggestions, setSuggestions] = useState<CapoSuggestions>({
    comfortable: [],
    highVoice: []
  })
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!vocalRangeReady) return
    window.electronAPI.suggestCapo(song.id).then(setSuggestions)
  }, [song.id, vocalRangeReady])

  const handleSaveFavorite = (capo: number) => {
    const next = song.favoriteCapo === capo ? null : capo
    onUpdate(song.id, { favoriteCapo: next })
  }

  const handleOpenUfret = () => {
    onRecordPlay(song.id)
    window.open(song.ufretUrl, '_blank')
  }

  const hasSuggestions =
    suggestions.comfortable.length > 0 || suggestions.highVoice.length > 0

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 truncate">{song.title}</h3>
          <p className="text-sm text-gray-500 truncate">{song.artist}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {song.favoriteCapo !== null && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">
              ★カポ{song.favoriteCapo}
            </span>
          )}
          {song.baseKey && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {noteDisplayName(song.baseKey)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-500">
        {(song.playCount ?? 0) > 0 && (
          <span className="bg-blue-50 border border-blue-100 text-blue-600 rounded px-2 py-0.5">
            {song.playCount}回演奏
          </span>
        )}
        {song.referenceType !== 'none' && (
          <span
            className={`rounded px-2 py-0.5 border ${
              song.referenceType === 'comfortable'
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-purple-50 border-purple-200 text-purple-700'
            }`}
          >
            {song.referenceType === 'comfortable' ? '🎵 楽に歌える' : '🎤 高い声'}
          </span>
        )}
      </div>

      {hasSuggestions && (
        <div>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="mt-2 text-xs text-blue-600 hover:underline"
          >
            {expanded ? 'カポ提案を隠す ▲' : 'カポ提案を見る ▼'}
          </button>
          {expanded && (
            <CapoSuggestion
              suggestions={suggestions}
              favoriteCapo={song.favoriteCapo}
              onSaveFavorite={handleSaveFavorite}
            />
          )}
        </div>
      )}

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
        <button
          onClick={handleOpenUfret}
          className="text-xs text-blue-500 hover:underline flex-1 text-left truncate"
        >
          UFretで開く →
        </button>
        <button
          onClick={() => {
            if (confirm(`「${song.title}」を削除しますか？`)) onDelete(song.id)
          }}
          className="text-xs text-red-400 hover:text-red-600 transition-colors"
        >
          削除
        </button>
      </div>
    </div>
  )
}
