import axios from 'axios'
import * as cheerio from 'cheerio'
import type { ScrapeResult } from '../types'

// ---- Music theory constants ----
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const ALIASES: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' }

// Diatonic chord root intervals (semitones from tonic) for each mode
const MAJOR_DIATONIC = new Set([0, 2, 4, 5, 7, 9, 11])
const MINOR_DIATONIC = new Set([0, 2, 3, 5, 7, 8, 10])

/** Return root semitone index of a chord name (e.g. "Am7" → 9), or null */
function chordRootSemitone(chord: string): number | null {
  const m = chord.match(/^([A-G][#b]?)/)
  if (!m) return null
  const root = ALIASES[m[1]] ?? m[1]
  const idx = NOTES.indexOf(root)
  return idx === -1 ? null : idx
}

/**
 * Determine the most likely key using diatonic chord scoring.
 * For each of the 24 candidate keys (12 major + 12 minor), count how many
 * chord roots (weighted: first chord ×3 as likely tonic) are diatonic.
 * The highest-scoring candidate wins.
 */
function detectKey(chords: string[]): string {
  if (chords.length === 0) return ''

  const weighted: number[] = []
  chords.forEach((chord, i) => {
    const s = chordRootSemitone(chord)
    if (s === null) return
    const weight = i === 0 ? 3 : 1
    for (let k = 0; k < weight; k++) weighted.push(s)
  })

  if (weighted.length === 0) return ''

  // Tonic hints: first chord root and last chord root often land on the tonic
  const firstRoot = chordRootSemitone(chords[0])
  const lastRoot = chordRootSemitone(chords[chords.length - 1])

  let bestScore = -1
  let bestKey = ''

  for (let root = 0; root < 12; root++) {
    let majorScore = 0
    let minorScore = 0
    for (const s of weighted) {
      const interval = (s - root + 12) % 12
      if (MAJOR_DIATONIC.has(interval)) majorScore++
      if (MINOR_DIATONIC.has(interval)) minorScore++
    }
    // Tonic bonus: first/last chord root matching the candidate key root
    const tonicBonus = (firstRoot === root ? 3 : 0) + (lastRoot === root ? 2 : 0)
    majorScore += tonicBonus
    minorScore += tonicBonus

    if (majorScore > bestScore) {
      bestScore = majorScore
      bestKey = NOTES[root]
    }
    // Minor only wins if strictly higher (major wins ties – more common in J-pop)
    if (minorScore > bestScore) {
      bestScore = minorScore
      bestKey = NOTES[root] + 'm'
    }
  }

  return bestKey
}

/** Extract all chord names from the UFret page */
function extractChords($: cheerio.CheerioAPI, scriptText: string): string[] {
  const chords: string[] = []

  // Primary: <rt> tags (visible chord labels in the rendered sheet)
  $('rt').each((_, el) => {
    const text = $(el).text().trim()
    if (text && /^[A-G]/.test(text)) chords.push(text)
  })
  if (chords.length > 0) return chords

  // Fallback: parse the ufret_chord_datas JS variable
  // Format: ["[D]\r", "[D]\u3000[A/C#]\u3000[Bm]\r", ...]  — chords in [brackets]
  const match = scriptText.match(/var\s+ufret_chord_datas\s*=\s*(\[[\s\S]*?\]);/)
  if (match) {
    try {
      const arr: string[] = JSON.parse(match[1])
      for (const item of arr) {
        const bracketMatches = item.match(/\[([A-G][^\]]*)\]/g) || []
        for (const bm of bracketMatches) {
          const chord = bm.slice(1, -1) // strip [ ]
          if (chord) chords.push(chord)
        }
      }
    } catch {
      // ignore parse errors
    }
  }

  return chords
}

export async function scrapeUfret(url: string): Promise<ScrapeResult> {
  const response = await axios.get(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
    },
    timeout: 10000
  })

  const $ = cheerio.load(response.data as string)

  const title = $('h1').first().text().trim() || $('title').text().split('|')[0].trim()
  const artist = $('a[href*="/artist.php?data="]').first().text().trim()

  const scriptText = $('script').text()
  const chords = extractChords($, scriptText)
  const baseKey = detectKey(chords)

  const rtCount = $('rt').length
  const hasChordData = /var\s+ufret_chord_datas/.test(scriptText)
  console.log('[scraper] rt tags:', rtCount, '| ufret_chord_datas found:', hasChordData, '| chords:', chords.slice(0, 10), '| baseKey:', baseKey)

  return { title, artist, baseKey }
}
