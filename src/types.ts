export type ReferenceType = 'none' | 'comfortable' | 'high_voice'

export interface Song {
  id: string
  title: string
  artist: string
  ufretUrl: string
  baseKey: string
  referenceCapo: number
  isEasyPlay: boolean
  referenceType: ReferenceType
  actualKey: string
  favoriteCapo: number | null
  createdAt: number
  playCount: number
  lastPlayedAt: number | null
}

export interface PlayHistory {
  id: string
  songId: string
  playedAt: number
}

export interface VocalRangeData {
  comfortable: {
    centerSemitone: number
    minSemitone: number
    maxSemitone: number
    centerKey: string
  } | null
  highVoice: {
    centerSemitone: number
    centerKey: string
  } | null
}

export interface AppStoreData {
  songs: Song[]
  vocalRange: VocalRangeData | null
  history: PlayHistory[]
}

export interface ScrapeResult {
  title: string
  artist: string
  baseKey: string
}

export interface CapoSuggestion {
  capo: number
  actualKey: string
  distance: number
}

export interface CapoSuggestions {
  comfortable: CapoSuggestion[]
  highVoice: CapoSuggestion[]
}
