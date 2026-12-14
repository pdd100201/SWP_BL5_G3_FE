import { expectedStrokeCount } from '../hangul/index.js'

const basicVowels = new Set([...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'])
const compoundVowels = new Set([...'ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ'])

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

export function filterHangulBank(records, { search = '', status = '', type = '' }) {
  const term = search.trim().toLocaleLowerCase('vi').normalize('NFC')
  return records.filter(record => {
    const data = record.draft ?? record.published ?? {}
    const text = [data.text, data.sound, data.word, data.meaning].filter(Boolean)
      .join(' ').toLocaleLowerCase('vi').normalize('NFC')
    return (!term || text.includes(term)) && (!status || hangulStatus(record) === status)
      && (!type || hangulType(data.text) === type)
  })
}

export function sortHangulBank(records, { sortBy = '', direction = 'asc' } = {}) {
  if (!sortBy) return records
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
    if (typeof a === 'number' && typeof b === 'number') return (a - b) * multiplier
    return String(a).localeCompare(String(b), 'vi', { numeric: true }) * multiplier
  })
}
