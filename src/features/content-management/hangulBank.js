import { expectedStrokeCount, practiceLetters } from '../hangul/index.js'

const basicVowels = new Set([...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'])
const compoundVowels = new Set([...'ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ'])
const canonicalOrder = new Map(practiceLetters.map((letter, index) => [letter.text, index]))

export function hangulType(text = '') {
  if (basicVowels.has(text)) return 'Nguyên âm cơ bản'
  if (compoundVowels.has(text)) return 'Nguyên âm ghép'
  if (/^[ㄱ-ㅎ]$/.test(text)) return 'Phụ âm đơn'
  return 'Chữ Hangul'
}

export function hangulStatus(record) {
  return record.draft ? (record.published ? 'revision' : 'draft') : 'published'
}

export function hangulStrokeMismatch(item = {}) {
  const expected = expectedStrokeCount(item.text)
  const actual = item.paths?.length ?? 0
  return expected !== null && actual !== expected ? { actual, expected } : null
}

export function hangulQuality(item = {}) {
  const hasAudio = Boolean(item.audio_normal_url || item.audioNormalUrl || item.audio_url || item.audioUrl)
  const hasStrokes = Boolean(item.paths?.length || item.stroke_description || item.strokeDescription)
  return { hasAudio, hasStrokes, complete: hasAudio && hasStrokes }
}

export function filterHangulBank(records, { search = '', status = '', type = '', quality = '' }) {
  const term = search.trim().toLocaleLowerCase('vi').normalize('NFC')
  return records.filter(record => {
    const data = record.draft ?? record.published ?? {}
    const text = [data.text, data.sound, data.word, data.meaning].filter(Boolean)
      .join(' ').toLocaleLowerCase('vi').normalize('NFC')
    const details = hangulQuality(data)
    return (!term || text.includes(term)) && (!status || hangulStatus(record) === status)
      && (!type || hangulType(data.text) === type)
      && (!quality || (quality === 'missing-audio' && !details.hasAudio) || (quality === 'missing-strokes' && !details.hasStrokes) || (quality === 'complete' && details.complete))
  })
}

function canonicalPosition(record) {
  const data = record.draft ?? record.published ?? {}
  return canonicalOrder.get(data.text) ?? Number.MAX_SAFE_INTEGER
}

function compareCanonical(left, right) {
  const position = canonicalPosition(left) - canonicalPosition(right)
  if (position) return position
  const leftText = left.draft?.text ?? left.published?.text ?? ''
  const rightText = right.draft?.text ?? right.published?.text ?? ''
  return String(leftText).localeCompare(String(rightText), 'ko') || String(left.id).localeCompare(String(right.id))
}

export function sortHangulBank(records, { sortBy = '', direction = 'asc' } = {}) {
  if (!sortBy) return [...records].sort(compareCanonical)
  const multiplier = direction === 'desc' ? -1 : 1
  return [...records].sort((left, right) => {
    const leftData = left.draft ?? left.published ?? {}
    const rightData = right.draft ?? right.published ?? {}
    const value = (record, item) => {
      if (sortBy === 'text') return item.text ?? ''
      if (sortBy === 'type') return hangulType(item.text)
      if (sortBy === 'word') return item.word ?? ''
      if (sortBy === 'strokes') return item.paths?.length ?? 0
      if (sortBy === 'status') return hangulStatus(record)
      return ''
    }
    const a = value(left, leftData)
    const b = value(right, rightData)
    const result = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), 'vi', { numeric: true })
    return (result || compareCanonical(left, right)) * multiplier
  })
}
