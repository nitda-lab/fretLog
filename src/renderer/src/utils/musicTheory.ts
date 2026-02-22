export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const
export type Note = (typeof NOTES)[number]

const ALIASES: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#'
}

export function noteToSemitone(note: string): number {
  const isMinor = note.endsWith('m') && !note.endsWith('dim')
  const root = isMinor ? note.slice(0, -1) : note
  const normalized = ALIASES[root] ?? root
  const idx = NOTES.indexOf(normalized as Note)
  return idx === -1 ? 0 : idx
}

export function transposeKey(baseKey: string, semitones: number): string {
  const isMinor = baseKey.endsWith('m') && !baseKey.endsWith('dim')
  const root = isMinor ? baseKey.slice(0, -1) : baseKey
  const normalized = ALIASES[root] ?? root
  const base = NOTES.indexOf(normalized as Note)
  const newIdx = ((base + semitones) % 12 + 12) % 12
  return NOTES[newIdx] + (isMinor ? 'm' : '')
}

export function circularDistance(a: number, b: number): number {
  const d = Math.abs(((a - b) % 12) + 12) % 12
  return d > 6 ? 12 - d : d
}

/** Returns display string e.g. "G#/Ab" for enharmonic equivalents */
export function noteDisplayName(note: string): string {
  const enharmonics: Record<string, string> = {
    'C#': 'C#/Db',
    'D#': 'D#/Eb',
    'F#': 'F#/Gb',
    'G#': 'G#/Ab',
    'A#': 'A#/Bb'
  }
  const root = note.replace(/m$/, '')
  const suffix = note.endsWith('m') ? 'm' : ''
  const display = enharmonics[root] ?? root
  return display + suffix
}

export function computeActualKey(baseKey: string, capo: number): string {
  return transposeKey(baseKey, capo)
}
