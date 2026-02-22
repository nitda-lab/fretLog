import type { Song, VocalRangeData, CapoSuggestion, CapoSuggestions } from '../../../types'
import { NOTES, noteToSemitone, transposeKey, circularDistance } from './musicTheory'

export function calculateVocalRange(songs: Song[]): VocalRangeData {
  const comfortable = songs.filter((s) => s.referenceType === 'comfortable')
  const highVoice = songs.filter((s) => s.referenceType === 'high_voice')

  const toComfortable = (
    arr: Song[]
  ): VocalRangeData['comfortable'] => {
    if (arr.length === 0) return null
    const semitones = arr.map((s) => noteToSemitone(s.actualKey))
    const avg = semitones.reduce((a, b) => a + b, 0) / semitones.length
    const center = Math.round(avg) % 12
    return {
      centerSemitone: center,
      minSemitone: Math.min(...semitones.map((s) => s % 12)),
      maxSemitone: Math.max(...semitones.map((s) => s % 12)),
      centerKey: NOTES[center]
    }
  }

  const toHighVoice = (arr: Song[]): VocalRangeData['highVoice'] => {
    if (arr.length === 0) return null
    const semitones = arr.map((s) => noteToSemitone(s.actualKey))
    const avg = semitones.reduce((a, b) => a + b, 0) / semitones.length
    const center = Math.round(avg) % 12
    return { centerSemitone: center, centerKey: NOTES[center] }
  }

  return {
    comfortable: toComfortable(comfortable),
    highVoice: toHighVoice(highVoice)
  }
}

export function suggestCapos(baseKey: string, vocalRange: VocalRangeData): CapoSuggestions {
  const baseSemitone = noteToSemitone(baseKey)

  const buildList = (center: number): CapoSuggestion[] =>
    Array.from({ length: 10 }, (_, capo) => {
      const actual = (baseSemitone + capo) % 12
      return {
        capo,
        actualKey: transposeKey(baseKey, capo),
        distance: circularDistance(actual, center)
      }
    }).sort((a, b) => a.distance - b.distance || a.capo - b.capo)

  return {
    comfortable: vocalRange.comfortable ? buildList(vocalRange.comfortable.centerSemitone) : [],
    highVoice: vocalRange.highVoice ? buildList(vocalRange.highVoice.centerSemitone) : []
  }
}
