import { useState, useMemo } from 'react'
import type { Song } from '../../../types'
import SongCard from '../components/SongCard'
import AddSongModal from '../components/AddSongModal'

type SortKey = 'createdAt' | 'playCount'

interface Props {
  songs: Song[]
  vocalRangeReady: boolean
  onUpdate: (id: string, updates: Partial<Song>) => void
  onDelete: (id: string) => void
  onAdd: (song: Song) => void
  onRecordPlay: (songId: string) => void
}

export default function SongListPage({
  songs,
  vocalRangeReady,
  onUpdate,
  onDelete,
  onAdd,
  onRecordPlay
}: Props) {
  const [showModal, setShowModal] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('createdAt')
  const [artistFilter, setArtistFilter] = useState('')

  const artists = useMemo(() => {
    const set = new Set(songs.map((s) => s.artist).filter(Boolean))
    return Array.from(set).sort()
  }, [songs])

  const filteredSongs = useMemo(() => {
    let result = [...songs]

    if (artistFilter) {
      result = result.filter((s) => s.artist === artistFilter)
    }

    if (sortKey === 'playCount') {
      result.sort((a, b) => (b.playCount ?? 0) - (a.playCount ?? 0))
    } else {
      result.sort((a, b) => b.createdAt - a.createdAt)
    }

    return result
  }, [songs, artistFilter, sortKey])

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-800">
          曲一覧 ({artistFilter ? `${filteredSongs.length}/` : ''}{songs.length})
        </h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 font-semibold shadow-sm"
        >
          + 追加
        </button>
      </div>

      {/* Sort/Filter toolbar */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
          <button
            onClick={() => setSortKey('createdAt')}
            className={`px-3 py-1.5 ${sortKey === 'createdAt' ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            追加順
          </button>
          <button
            onClick={() => setSortKey('playCount')}
            className={`px-3 py-1.5 border-l border-gray-200 ${sortKey === 'playCount' ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            演奏回数順
          </button>
        </div>

        {artists.length > 0 && (
          <select
            value={artistFilter}
            onChange={(e) => setArtistFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-600"
          >
            <option value="">アーティスト: すべて</option>
            {artists.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        )}

        {artistFilter && (
          <button
            onClick={() => setArtistFilter('')}
            className="text-xs text-gray-400 hover:text-gray-600 px-2"
          >
            ✕ クリア
          </button>
        )}
      </div>

      {songs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🎸</p>
          <p className="text-sm">UFretのURLから曲を追加しましょう</p>
        </div>
      ) : filteredSongs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">条件に一致する曲がありません</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredSongs.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              vocalRangeReady={vocalRangeReady}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onRecordPlay={onRecordPlay}
            />
          ))}
        </div>
      )}

      {showModal && (
        <AddSongModal
          onAdd={(song) => {
            onAdd(song)
            setShowModal(false)
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
