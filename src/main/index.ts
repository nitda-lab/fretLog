import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { scrapeUfret } from './scraper'
import {
  getAllSongs,
  addSong,
  updateSong,
  deleteSong,
  getVocalRange,
  setVocalRange,
  recordPlay,
  getHistory
} from './store'
import type { Song, VocalRangeData } from '../types'

// Music theory helpers (inlined to avoid cross-context import issues)
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const ALIASES: Record<string, string> = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#'
}

function noteToSemitone(note: string): number {
  const isMinor = note.endsWith('m') && !note.endsWith('dim')
  const root = isMinor ? note.slice(0, -1) : note
  const normalized = ALIASES[root] ?? root
  const idx = NOTES.indexOf(normalized)
  return idx === -1 ? 0 : idx
}

function transposeKey(baseKey: string, semitones: number): string {
  const isMinor = baseKey.endsWith('m') && !baseKey.endsWith('dim')
  const root = isMinor ? baseKey.slice(0, -1) : baseKey
  const normalized = ALIASES[root] ?? root
  const base = NOTES.indexOf(normalized)
  const newIdx = ((base + semitones) % 12 + 12) % 12
  return NOTES[newIdx] + (isMinor ? 'm' : '')
}

/** Circular mean of semitone values (0-11) using vector averaging */
function circularMean(semitones: number[]): number {
  const TAU = 2 * Math.PI
  let sinSum = 0
  let cosSum = 0
  for (const s of semitones) {
    const angle = (s / 12) * TAU
    sinSum += Math.sin(angle)
    cosSum += Math.cos(angle)
  }
  const meanAngle = Math.atan2(sinSum, cosSum)
  return ((Math.round((meanAngle / TAU) * 12) % 12) + 12) % 12
}

function calcVocalRange(songs: Song[]): VocalRangeData {
  // Use the original key (capo=0, easy mode off) for vocal range detection
  const toSemitone = (s: Song) => noteToSemitone(s.baseKey)

  const comfortable = songs.filter((s) => s.referenceType === 'comfortable' && s.baseKey)
  const highVoice = songs.filter((s) => s.referenceType === 'high_voice' && s.baseKey)

  const toResult = (
    arr: Song[]
  ): { centerSemitone: number; minSemitone: number; maxSemitone: number; centerKey: string } | null => {
    if (arr.length === 0) return null
    const semitones = arr.map(toSemitone)
    const center = circularMean(semitones)
    return {
      centerSemitone: center,
      minSemitone: Math.min(...semitones),
      maxSemitone: Math.max(...semitones),
      centerKey: NOTES[center]
    }
  }

  const hvSemitones = highVoice.map(toSemitone)
  const hvCenter = hvSemitones.length > 0 ? circularMean(hvSemitones) : null

  return {
    comfortable: toResult(comfortable),
    highVoice:
      hvCenter !== null
        ? { centerSemitone: hvCenter, centerKey: NOTES[hvCenter] }
        : null
  }
}

function suggestCapos(
  baseKey: string,
  vocalRange: VocalRangeData
): { comfortable: { capo: number; actualKey: string; distance: number }[]; highVoice: { capo: number; actualKey: string; distance: number }[] } {
  const baseSemitone = noteToSemitone(baseKey)

  const circularDist = (a: number, b: number): number => {
    const d = Math.abs(a - b) % 12
    return d > 6 ? 12 - d : d
  }

  const buildList = (center: number) =>
    Array.from({ length: 10 }, (_, capo) => {
      const actual = (baseSemitone + capo) % 12
      return {
        capo,
        actualKey: transposeKey(baseKey, capo),
        distance: circularDist(actual, center)
      }
    }).sort((a, b) => a.distance - b.distance || a.capo - b.capo)

  return {
    comfortable: vocalRange.comfortable
      ? buildList(vocalRange.comfortable.centerSemitone)
      : [],
    highVoice: vocalRange.highVoice ? buildList(vocalRange.highVoice.centerSemitone) : []
  }
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'FretLog',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// IPC Handlers
ipcMain.handle('ufret:scrape', async (_event, url: string) => {
  return await scrapeUfret(url)
})

ipcMain.handle('songs:getAll', () => {
  return getAllSongs()
})

ipcMain.handle('songs:add', (_event, song: Song) => {
  return addSong(song)
})

ipcMain.handle('songs:update', (_event, id: string, updates: Partial<Song>) => {
  return updateSong(id, updates)
})

ipcMain.handle('songs:delete', (_event, id: string) => {
  deleteSong(id)
})

ipcMain.handle('songs:recordPlay', (_event, songId: string) => {
  return recordPlay(songId)
})

ipcMain.handle('songs:getHistory', () => {
  return getHistory()
})

ipcMain.handle('songs:suggestCapo', (_event, songId: string) => {
  const songs = getAllSongs()
  const song = songs.find((s) => s.id === songId)
  if (!song) return { comfortable: [], highVoice: [] }
  const vocalRange = getVocalRange()
  if (!vocalRange) return { comfortable: [], highVoice: [] }
  return suggestCapos(song.baseKey, vocalRange)
})

ipcMain.handle('vocalRange:get', () => {
  return getVocalRange()
})

ipcMain.handle('vocalRange:calculate', () => {
  const songs = getAllSongs()
  const referenceSongs = songs.filter((s) => s.referenceType !== 'none')
  if (referenceSongs.length === 0) {
    setVocalRange(null)
    return null
  }
  const result = calcVocalRange(referenceSongs)
  setVocalRange(result)
  return result
})

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.songkeymutcher')
  }

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
