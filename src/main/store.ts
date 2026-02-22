import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import type { AppStoreData, Song, VocalRangeData, PlayHistory } from '../types'

const defaultStore: AppStoreData = {
  songs: [],
  vocalRange: null,
  history: []
}

function getStorePath(): string {
  const userDataPath = app.getPath('userData')
  return join(userDataPath, 'store.json')
}

function readStore(): AppStoreData {
  const path = getStorePath()
  if (!existsSync(path)) {
    return { ...defaultStore }
  }
  try {
    const raw = readFileSync(path, 'utf-8')
    const data = JSON.parse(raw) as AppStoreData
    // Migrate: ensure history exists and songs have playCount/lastPlayedAt
    if (!data.history) data.history = []
    data.songs = data.songs.map((s) => ({
      playCount: 0,
      lastPlayedAt: null,
      ...s
    }))
    return data
  } catch {
    return { ...defaultStore }
  }
}

function writeStore(data: AppStoreData): void {
  const path = getStorePath()
  const dir = join(path, '..')
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf-8')
}

export function getAllSongs(): Song[] {
  return readStore().songs
}

export function addSong(song: Song): Song {
  const store = readStore()
  store.songs.push(song)
  writeStore(store)
  return song
}

export function updateSong(id: string, updates: Partial<Song>): Song | null {
  const store = readStore()
  const idx = store.songs.findIndex((s) => s.id === id)
  if (idx === -1) return null
  store.songs[idx] = { ...store.songs[idx], ...updates }
  writeStore(store)
  return store.songs[idx]
}

export function deleteSong(id: string): void {
  const store = readStore()
  store.songs = store.songs.filter((s) => s.id !== id)
  store.history = store.history.filter((h) => h.songId !== id)
  writeStore(store)
}

export function getVocalRange(): VocalRangeData | null {
  return readStore().vocalRange
}

export function setVocalRange(vocalRange: VocalRangeData | null): void {
  const store = readStore()
  store.vocalRange = vocalRange
  writeStore(store)
}

export function recordPlay(songId: string): Song | null {
  const store = readStore()
  const idx = store.songs.findIndex((s) => s.id === songId)
  if (idx === -1) return null
  const now = Date.now()
  store.songs[idx] = {
    ...store.songs[idx],
    playCount: (store.songs[idx].playCount || 0) + 1,
    lastPlayedAt: now
  }
  const entry: PlayHistory = {
    id: now.toString(36) + Math.random().toString(36).slice(2),
    songId,
    playedAt: now
  }
  store.history.push(entry)
  writeStore(store)
  return store.songs[idx]
}

export function getHistory(): PlayHistory[] {
  return readStore().history
}
