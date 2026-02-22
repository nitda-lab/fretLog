import type { Song, VocalRangeData, ScrapeResult, CapoSuggestions } from '../../types'

declare global {
  interface Window {
    electronAPI: {
      scrapeUfret: (url: string) => Promise<ScrapeResult>
      getSongs: () => Promise<Song[]>
      addSong: (song: Song) => Promise<Song>
      updateSong: (id: string, updates: Partial<Song>) => Promise<Song>
      deleteSong: (id: string) => Promise<void>
      suggestCapo: (songId: string) => Promise<CapoSuggestions>
      getVocalRange: () => Promise<VocalRangeData | null>
      calculateVocalRange: () => Promise<VocalRangeData | null>
    }
  }
}
