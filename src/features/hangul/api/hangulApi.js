import { getJson } from '../../../shared/services/apiClient.js'

const catalogPath = '/api/v1/catalog/hangul'

export function getHangulPage(page, signal) {
  return getJson(`${catalogPath}?page=${page}`, { signal })
}

export function getHangulStrokes(code, signal) {
  return getJson(`${catalogPath}/${encodeURIComponent(code)}/strokes`, { signal })
}
