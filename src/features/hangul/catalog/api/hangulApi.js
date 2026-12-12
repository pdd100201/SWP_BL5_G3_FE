import { getJson } from '../../../../shared/api/apiClient.js'

const catalogPath = '/api/v1/catalog/hangul'

export async function getHangulPage(page, signal) {
  if (import.meta.env.VITE_LEARNING_CATALOG_API !== 'false') {
    const pageSize = 24
    const letters = await getJson('/api/v1/hangul', { signal, cache: 'no-store' })
    const start = page * pageSize
    return {
      items: letters.slice(start, start + pageSize).map(letter => ({ code: letter.id, text: letter.text })),
      hasNext: start + pageSize < letters.length,
    }
  }
  return getJson(`${catalogPath}?page=${page}`, { signal })
}

export async function getHangulStrokes(code, signal) {
  if (import.meta.env.VITE_LEARNING_CATALOG_API !== 'false') {
    const letters = await getJson('/api/v1/hangul', { signal, cache: 'no-store' })
    const letter = letters.find(item => item.id === code)
    if (!letter) throw new Error('Không tìm thấy chữ Hangul.')
    return {
      canvasWidth: 300,
      canvasHeight: 300,
      strokes: letter.paths.map((svgPath, index) => ({ strokeNo: index + 1, svgPath })),
    }
  }
  return getJson(`${catalogPath}/${encodeURIComponent(code)}/strokes`, { signal })
}
