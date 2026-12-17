import { getJson } from '../../../../shared/api/apiClient.js'

export async function getHangulPage(page, signal) {
  // The alphabet screen is a single 40-character learning set, not a paged feed.
  const pageSize = 40
  const letters = await getJson('/api/v1/hangul', { signal, cache: 'no-store' })
  const start = page * pageSize
  return {
    items: letters.slice(start, start + pageSize).map(letter => ({ code: letter.id, text: letter.text })),
    hasNext: start + pageSize < letters.length,
  }
}

export async function getHangulLetter(code, signal) {
  const letters = await getJson('/api/v1/hangul', { signal, cache: 'no-store' })
  return letters.find(letter => letter.id === code || letter.text === code) ?? null
}
