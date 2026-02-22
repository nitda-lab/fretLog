import { useState } from 'react'
import type { Song, ReferenceType, VocalRangeData } from '../../../types'
import { noteDisplayName } from '../utils/musicTheory'

interface Props {
  songs: Song[]
  vocalRange: VocalRangeData | null
  onUpdate: (id: string, updates: Partial<Song>) => void
  onRecalculate: () => Promise<void>
  onAdd: (song: Song) => void
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function ReferenceEditor({
  song,
  onChange
}: {
  song: Song
  onChange: (updates: Partial<Song>) => void
}) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900 truncate">{song.title}</p>
          <p className="text-xs text-gray-500 truncate">{song.artist}</p>
        </div>
        {song.baseKey && (
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full shrink-0">
            原曲キー: {noteDisplayName(song.baseKey)}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {(
          [
            { value: 'none', label: '使わない' },
            { value: 'comfortable', label: '🎵 楽に歌える' },
            { value: 'high_voice', label: '🎤 高い声' }
          ] as { value: ReferenceType; label: string }[]
        ).map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ referenceType: opt.value })}
            className={`px-2 py-1 rounded text-xs border transition-colors ${
              song.referenceType === opt.value
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function VocalRangePage({
  songs,
  vocalRange,
  onUpdate,
  onRecalculate,
  onAdd
}: Props) {
  const [calculating, setCalculating] = useState(false)
  const [showAddUrl, setShowAddUrl] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [scraping, setScraping] = useState(false)

  const handleRecalculate = async () => {
    setCalculating(true)
    try {
      await onRecalculate()
    } finally {
      setCalculating(false)
    }
  }

  const handleScrapeAndAdd = async () => {
    if (!newUrl.trim()) return
    setScraping(true)
    try {
      const result = await window.electronAPI.scrapeUfret(newUrl.trim())
      const song: Song = {
        id: generateId(),
        title: result.title || '',
        artist: result.artist || '',
        ufretUrl: newUrl.trim(),
        baseKey: result.baseKey || '',
        referenceCapo: 0,
        isEasyPlay: false,
        referenceType: 'comfortable',
        actualKey: result.baseKey || '',
        favoriteCapo: null,
        createdAt: Date.now()
      }
      onAdd(song)
      setNewUrl('')
      setShowAddUrl(false)
    } catch {
      alert('UFretの情報取得に失敗しました')
    } finally {
      setScraping(false)
    }
  }

  const referenceSongs = songs.filter((s) => s.referenceType !== 'none')

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold text-gray-800 mb-1">音域設定</h2>
      <p className="text-sm text-gray-500 mb-4">
        歌える曲を選んでカポ位置を設定し、「音域を計算」で最適カポが提案されます。
      </p>

      {/* Vocal range result */}
      {vocalRange && (
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
          <p className="text-sm font-bold text-gray-700 mb-2">現在の音域設定</p>
          <div className="flex flex-wrap gap-4">
            {vocalRange.comfortable && (
              <div className="text-center">
                <p className="text-xs text-green-600 font-semibold">🎵 楽に歌える</p>
                <p className="text-2xl font-bold text-green-700">
                  {noteDisplayName(vocalRange.comfortable.centerKey)}
                </p>
                <p className="text-xs text-gray-500">中心キー</p>
              </div>
            )}
            {vocalRange.highVoice && (
              <div className="text-center">
                <p className="text-xs text-purple-600 font-semibold">🎤 高い声</p>
                <p className="text-2xl font-bold text-purple-700">
                  {noteDisplayName(vocalRange.highVoice.centerKey)}
                </p>
                <p className="text-xs text-gray-500">中心キー</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Songs list */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-gray-700">
            リファレンス曲設定 ({referenceSongs.length}曲選択中)
          </p>
          <button
            onClick={() => setShowAddUrl((v) => !v)}
            className="text-xs text-blue-500 hover:underline"
          >
            + URLから追加
          </button>
        </div>

        {showAddUrl && (
          <div className="mb-3 flex gap-2">
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://www.ufret.jp/song.php?data=..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleScrapeAndAdd}
              disabled={scraping}
              className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:opacity-50 whitespace-nowrap"
            >
              {scraping ? '取得中...' : '追加'}
            </button>
          </div>
        )}

        {songs.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">
            曲を追加すると、ここで音域検出に使う曲を選択できます
          </p>
        ) : (
          <div className="grid gap-2">
            {songs.map((song) => (
              <ReferenceEditor
                key={song.id}
                song={song}
                onChange={(updates) => onUpdate(song.id, updates)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Calculate button */}
      <button
        onClick={handleRecalculate}
        disabled={calculating || referenceSongs.length === 0}
        className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
      >
        {calculating ? '計算中...' : '🎵 音域を計算してカポ提案を更新'}
      </button>
      {referenceSongs.length === 0 && (
        <p className="text-xs text-gray-400 text-center mt-1">
          1曲以上リファレンスに設定してください
        </p>
      )}
    </div>
  )
}
