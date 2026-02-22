import { contextBridge, ipcRenderer } from 'electron'
import type { Song, VocalRangeData, ScrapeResult, CapoSuggestions, PlayHistory } from '../types'

const api = {
  scrapeUfret: (url: string): Promise<ScrapeResult> => ipcRenderer.invoke('ufret:scrape', url),

  getSongs: (): Promise<Song[]> => ipcRenderer.invoke('songs:getAll'),
  addSong: (song: Song): Promise<Song> => ipcRenderer.invoke('songs:add', song),
  updateSong: (id: string, updates: Partial<Song>): Promise<Song> =>
    ipcRenderer.invoke('songs:update', id, updates),
  deleteSong: (id: string): Promise<void> => ipcRenderer.invoke('songs:delete', id),
  suggestCapo: (songId: string): Promise<CapoSuggestions> =>
    ipcRenderer.invoke('songs:suggestCapo', songId),
  recordPlay: (songId: string): Promise<Song | null> =>
    ipcRenderer.invoke('songs:recordPlay', songId),
  getHistory: (): Promise<PlayHistory[]> => ipcRenderer.invoke('songs:getHistory'),

  getVocalRange: (): Promise<VocalRangeData | null> => ipcRenderer.invoke('vocalRange:get'),
  calculateVocalRange: (): Promise<VocalRangeData | null> =>
    ipcRenderer.invoke('vocalRange:calculate')
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
