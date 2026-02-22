import { useState } from 'react'
import type { Song, ReferenceType } from '../../../types'
import { computeActualKey } from '../utils/musicTheory'

interface Props {
  onAdd: (song: Song) => void
  onClose: () => void
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export default function AddSongModal({ onAdd, onClose }: Props) {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [baseKey, setBaseKey] = useState('')
  const [capo, setCapo] = useState(0)
  const [isEasyPlay, setIsEasyPlay] = useState(false)
  const [referenceType, setReferenceType] = useState<ReferenceType>('none')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [scraped, setScraped] = useState(false)

  const handleScrape = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    try {
      const result = await window.electronAPI.scrapeUfret(url.trim())
      setTitle(result.title || '')
      setArtist(result.artist || '')
      setBaseKey(result.baseKey || '')
      setScraped(true)
    } catch (e) {
      setError('UFretページの取得に失敗しました。URLを確認してください。')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = () => {
    if (!title.trim() || !url.trim()) {
      setError('タイトルとURLは必須です')
      return
    }
    const actualKey = baseKey ? computeActualKey(baseKey, capo) : ''
    const song: Song = {
      id: generateId(),
      title: title.trim(),
      artist: artist.trim(),
      ufretUrl: url.trim(),
      baseKey: baseKey.trim(),
      referenceCapo: capo,
      isEasyPlay,
      referenceType,
      actualKey,
      favoriteCapo: null,
      createdAt: Date.now()
    }
    onAdd(song)
  }

  const actualKey = baseKey ? computeActualKey(baseKey, capo) : ''

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">曲を追加</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            >
              ×
            </button>
          </div>

          {/* UFret URL */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              UFret URL <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.ufret.jp/song.php?data=..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleScrape}
                disabled={loading || !url.trim()}
                className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {loading ? '取得中...' : '情報取得'}
              </button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </div>

          {/* Title */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              曲名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="曲名"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Artist */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">アーティスト</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="アーティスト名"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Base key */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ベースキー
              {scraped && !baseKey && (
                <span className="text-orange-500 ml-1 text-xs">（自動取得できませんでした）</span>
              )}
            </label>
            <input
              type="text"
              value={baseKey}
              onChange={(e) => setBaseKey(e.target.value)}
              placeholder="例: G, Am, C"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Capo */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              カポ位置 (音域検出用)
              {actualKey && (
                <span className="ml-2 text-blue-600 text-xs font-normal">
                  実音キー: {actualKey}
                </span>
              )}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={9}
                value={capo}
                onChange={(e) => setCapo(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm font-mono w-8 text-center">{capo}</span>
            </div>
          </div>

          {/* Easy play */}
          <div className="mb-3 flex items-center gap-2">
            <input
              type="checkbox"
              id="easyPlay"
              checked={isEasyPlay}
              onChange={(e) => setIsEasyPlay(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="easyPlay" className="text-sm text-gray-700">
              簡単弾きモード ON
            </label>
          </div>

          {/* Reference type */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">音域検出用</label>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: 'none', label: '使用しない' },
                  { value: 'comfortable', label: '🎵 楽に歌える' },
                  { value: 'high_voice', label: '🎤 高い声で歌える' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setReferenceType(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    referenceType === opt.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              キャンセル
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 font-semibold"
            >
              追加する
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
