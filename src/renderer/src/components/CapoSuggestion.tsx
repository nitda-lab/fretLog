import type { CapoSuggestions } from '../../../types'
import { noteDisplayName } from '../utils/musicTheory'

interface Props {
  suggestions: CapoSuggestions
  favoriteCapo: number | null
  onSaveFavorite: (capo: number) => void
}

function SuggestionRow({
  label,
  items,
  favoriteCapo,
  onSave,
  color
}: {
  label: string
  items: CapoSuggestions['comfortable']
  favoriteCapo: number | null
  onSave: (capo: number) => void
  color: string
}) {
  if (items.length === 0) return null
  const best = items.slice(0, 3)

  return (
    <div className="mt-2">
      <span className={`text-xs font-semibold ${color} mb-1 block`}>{label}</span>
      <div className="flex flex-wrap gap-2">
        {best.map((s) => (
          <button
            key={s.capo}
            onClick={() => onSave(s.capo)}
            title={`このカポを★に保存`}
            className={`flex items-center gap-1 px-2 py-1 rounded text-sm border transition-colors ${
              favoriteCapo === s.capo
                ? 'bg-yellow-100 border-yellow-400 font-bold'
                : 'bg-white border-gray-200 hover:border-blue-400'
            }`}
          >
            <span className="font-mono">カポ{s.capo}</span>
            <span className="text-gray-500 text-xs">({noteDisplayName(s.actualKey)})</span>
            {favoriteCapo === s.capo && <span className="text-yellow-500">★</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function CapoSuggestion({ suggestions, favoriteCapo, onSaveFavorite }: Props) {
  const hasData =
    suggestions.comfortable.length > 0 || suggestions.highVoice.length > 0

  if (!hasData) return null

  return (
    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
      <p className="text-xs text-blue-700 font-semibold mb-1">カポ提案</p>
      <SuggestionRow
        label="🎵 楽に歌えるキー"
        items={suggestions.comfortable}
        favoriteCapo={favoriteCapo}
        onSave={onSaveFavorite}
        color="text-green-700"
      />
      <SuggestionRow
        label="🎤 高い声で歌えるキー"
        items={suggestions.highVoice}
        favoriteCapo={favoriteCapo}
        onSave={onSaveFavorite}
        color="text-purple-700"
      />
      {favoriteCapo !== null && (
        <p className="text-xs text-yellow-700 mt-2">
          ★ お気に入りカポ: {favoriteCapo}
        </p>
      )}
    </div>
  )
}
