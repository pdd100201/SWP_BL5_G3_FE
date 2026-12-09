import { practiceLetters } from '../hangul/practiceLetters.js'
import { topikQuestions } from '../learning/modules.js'
import { lesson } from '../shadowing/lesson.js'

export const catalogSections = {
  hangul: { title: 'Ngân hàng chữ Hangul', item: 'chữ', student: '/practise' },
  shadowing: { title: 'Quản lý video Shadowing', item: 'video', student: '/learn/shadowing' },
  topik: { title: 'Quản lý bộ đề TOPIK', item: 'bộ đề', student: '/learn/topik' },
}

function seed(id, data) {
  return { id, published: data }
}

export const initialCatalog = {
  hangul: practiceLetters.map((letter, index) => seed('letter-' + (index + 1), letter)),
  shadowing: [seed('greetings', lesson)],
  topik: [seed('demo', { title: 'Bộ đề mẫu · Nghe và đọc', level: 'TOPIK I', duration: 1, questions: topikQuestions })],
}

export function publishedItems(records) {
  return records.flatMap(record => record.published ? [{ ...record.published, id: record.id }] : [])
}

export function updateCatalog(records, id, action, data) {
  const record = records.find(item => item.id === id)
  if (!record) return action === 'draft' ? [...records, { id, draft: data }] : records

  return records.map(item => {
    if (item !== record) return item
    if (action === 'draft') return { ...item, draft: data }
    if (action === 'publish' && item.draft) return { id, published: item.draft }
    if (action === 'archive' && item.published) return { id, draft: item.draft ?? item.published }
    return item
  })
}

function integer(value, min, max) {
  return /^\d+$/.test(String(value)) && Number(value) >= min && Number(value) <= max
}

export function parseCatalogItem(kind, fields, rows = []) {
  const get = name => String(fields.get(name) ?? '').trim()

  if (kind === 'hangul') {
    const [text, sound, word, meaning, note] = ['text', 'sound', 'word', 'meaning', 'note'].map(get)
    const paths = get('paths').split(/\r?\n/).map(value => value.trim()).filter(Boolean)
    const isHangul = /^[\p{Script=Hangul}]+$/u
    if ([...text].length !== 1 || !isHangul.test(text) || !isHangul.test(sound) || !isHangul.test(word) || !meaning || !note) {
      return { error: 'Nhập một chữ Hangul, âm đọc, từ ví dụ, nghĩa và hướng dẫn viết.' }
    }
    if (!paths.length || paths.some(path => !/^[Mm]\s*-?\d[MmZzLlHhVvCcSsQqTtAaEe0-9. ,+-]*$/.test(path))) {
      return { error: 'Cần ít nhất một đường dẫn SVG của nét viết, mỗi nét trên một dòng và bắt đầu bằng M.' }
    }
    return { data: { text, sound, word, meaning, note, paths } }
  }

  const title = get('title')
  if (!title) return { error: 'Nhập tiêu đề.' }

  if (kind === 'shadowing') {
    const author = get('author')
    const videoId = get('videoId')
    if (!author || !/^[A-Za-z0-9_-]{11}$/.test(videoId) || !integer(get('end'), 1, 86400)) {
      return { error: 'Nhập nguồn video, mã YouTube 11 ký tự và thời điểm kết thúc tính bằng giây.' }
    }
    const end = Number(get('end'))
    const cues = rows.map(row => ({
      start: Number(row.start), korean: row.korean.trim(), romanization: row.romanization.trim(), meaning: row.meaning.trim(),
    }))
    if (!rows.length || rows.some((row, i) => !integer(row.start, 0, end - 1)
      || !cues[i].korean || !cues[i].meaning || (i > 0 && cues[i - 1].start >= cues[i].start))) {
      return { error: 'Thêm ít nhất một câu. Mốc phải tăng dần, nằm trước điểm kết thúc và có lời tiếng Hàn cùng bản dịch.' }
    }
    return { data: { title, author, videoId, end, cues } }
  }

  const level = get('level')
  const duration = get('duration')
  if (!['TOPIK I', 'TOPIK II'].includes(level) || !integer(duration, 1, 300)) {
    return { error: 'Chọn cấp độ và nhập thời lượng từ 1 đến 300 phút.' }
  }
  const questions = rows.map(row => ({
    section: row.section, prompt: row.prompt.trim(), options: row.options.split(/\r?\n/).map(value => value.trim()),
    correct: Number(row.correct) - 1,
    ...(row.section === 'Nghe' ? { audio: row.source.trim() } : { korean: row.source.trim() }),
  }))
  if (!rows.length || rows.some((row, i) => {
    const item = questions[i]
    return !['Nghe', 'Đọc'].includes(item.section) || !item.prompt || !row.source.trim() || item.options.length < 2
      || item.options.length > 4 || item.options.some(option => !option)
      || new Set(item.options).size !== item.options.length || !integer(row.correct, 1, item.options.length)
  })) return { error: 'Mỗi câu cần đề bài, nội dung tiếng Hàn, 2–4 lựa chọn khác nhau và số thứ tự đáp án hợp lệ.' }

  return { data: { title, level, duration: Number(duration), questions } }
}
