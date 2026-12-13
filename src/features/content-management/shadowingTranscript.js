export function youtubeVideoId(input) {
  const value = input.trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) return ''
    const host = url.hostname.toLowerCase()
    const parts = url.pathname.split('/').filter(Boolean)
    const id = ['youtu.be', 'www.youtu.be'].includes(host) ? parts[0]
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(host)
        ? (url.pathname === '/watch' ? url.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : '')
        : ''
    return /^[A-Za-z0-9_-]{11}$/.test(id ?? '') ? id : ''
  } catch {
    return ''
  }
}

export function formatTimestamp(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = String(seconds % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}

export function formatTranscript(cues = [], field) {
  return cues.filter(cue => cue[field]?.trim()).map(cue => `${formatTimestamp(cue.start)}\n${cue[field]}`).join('\n\n')
}

export function parseTranscript(text, language) {
  const cues = []
  let current
  for (const [index, raw] of text.replace(/^\uFEFF/, '').split(/\r?\n/).entries()) {
    const line = raw.trim()
    if (!line) continue
    const match = /^\[?(\d{1,3}:\d{2}(?::\d{2})?)\]?(?:\s+(.+))?$/.exec(line)
    if (match) {
      const parts = match[1].split(':').map(Number)
      const start = parts.reduce((total, part) => total * 60 + part, 0)
      if (parts.at(-1) >= 60 || parts.length === 3 && parts[1] >= 60 || start >= 86400) {
        throw new Error(`Phụ đề ${language}: mốc thời gian không hợp lệ ở dòng ${index + 1}.`)
      }
      if (current && start <= current.start) throw new Error(`Phụ đề ${language}: các mốc phải tăng dần, không được trùng nhau.`)
      current = { start, text: match[2] ?? '' }
      cues.push(current)
    } else {
      if (!current || /^\[?\d+:/.test(line)) throw new Error(`Phụ đề ${language}: cần mốc dạng 0:00 trước nội dung ở dòng ${index + 1}.`)
      current.text = [current.text, line].filter(Boolean).join(' ')
    }
  }
  if (!cues.length || cues.length > 200) throw new Error(`Phụ đề ${language} cần từ 1 đến 200 mốc thời gian.`)
  if (cues.some(cue => !cue.text || cue.text.length > 300)) throw new Error(`Phụ đề ${language}: mỗi mốc cần nội dung, tối đa 300 ký tự.`)
  return cues
}

export function transcriptRows(korean, vietnamese, previous = []) {
  const cues = parseTranscript(korean, 'tiếng Hàn')
  const translations = vietnamese.trim() ? parseTranscript(vietnamese, 'tiếng Việt') : []
  if (translations.length && (translations.length !== cues.length || cues.some((cue, i) => cue.start !== translations[i].start))) {
    throw new Error('Phụ đề tiếng Việt phải có cùng số mốc và thời gian tương ứng với phụ đề tiếng Hàn.')
  }
  return cues.map((cue, index) => ({
    start: cue.start,
    korean: cue.text,
    meaning: translations[index]?.text ?? '',
    romanization: previous.find(item => item.start === cue.start && item.korean === cue.text)?.romanization ?? '',
  }))
}
