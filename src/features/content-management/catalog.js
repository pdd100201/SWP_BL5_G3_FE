import { expectedStrokeCount, practiceLetters } from '../hangul/index.js'
import { learningPaths } from '../../shared/lib/learningModules.js'
import { topikQuestions } from '../topik/index.js'
import { lesson } from '../shadowing/index.js'

export const catalogSections = {
  hangul: { title: 'Ngân hàng chữ Hangul', item: 'chữ', student: learningPaths.hangul },
  recognition: { title: 'Ngân hàng câu hỏi nhận diện', item: 'câu hỏi', student: '/recognize' },
  shadowing: { title: 'Quản lý video Shadowing', item: 'video', student: learningPaths.shadowing },
  topik: { title: 'Quản lý bộ đề TOPIK', item: 'bộ đề', student: learningPaths.topik },
}

function seed(id, data) {
  return { id, published: data }
}

export const initialCatalog = {
  hangul: practiceLetters.map((letter, index) => seed('letter-' + (index + 1), letter)),
  recognition: [seed('recognize-demo-a', { title: 'Nhận diện chữ ㅏ', mode: 'MEANING', prompt: 'ㅏ', explanation: 'ㅏ phát âm là a.', options: ['ㅏ', 'ㅓ', 'ㅗ'], correct: 0 })],
  shadowing: [seed('greetings', lesson)],
  topik: [
    seed('demo', { title: 'Bộ đề mẫu 1 · Nghe và đọc', level: 'TOPIK I', duration: 1, questions: topikQuestions }),
    seed('daily-life', { title: 'Bộ đề mẫu 2 · Sinh hoạt hằng ngày', level: 'TOPIK I', duration: 3, questions: [
      { section: 'Nghe', audio: '아침에 우유를 마셔요.', prompt: 'Người nói uống gì vào buổi sáng?', options: ['Nước', 'Sữa', 'Cà phê'], correct: 1 },
      { section: 'Đọc', korean: '오늘은 비가 와요. 그래서 집에 있어요.', prompt: 'Vì sao người nói ở nhà?', options: ['Vì trời mưa', 'Vì có khách', 'Vì phải làm việc'], correct: 0 },
    ] }),
    seed('weekend-plans', { title: 'Bộ đề mẫu 1 · Kế hoạch cuối tuần', level: 'TOPIK II', duration: 4, questions: [
      { section: 'Nghe', audio: '주말에 등산을 가려고 했지만 비가 와서 영화를 보기로 했어요.', prompt: 'Người nói quyết định làm gì?', options: ['Leo núi', 'Đi bơi', 'Xem phim'], correct: 2 },
      { section: 'Đọc', korean: '도서관은 다음 주부터 한 시간 일찍 문을 닫습니다. 책을 빌리려면 오후 일곱 시 전에 방문해 주세요.', prompt: 'Muốn mượn sách, cần đến khi nào?', options: ['Trước 7 giờ tối', 'Sau 7 giờ tối', 'Chỉ vào cuối tuần'], correct: 0 },
    ] }),
  ],
}

export function publishedItems(records) {
  return records.flatMap(record => record.published ? [{ ...record.published, id: record.id }] : [])
}

export function updateCatalog(records, id, action, data) {
  const record = records.find(item => item.id === id)
  if (!record) return action === 'draft' ? [...records, { id, draft: data }] : action === 'publish' ? [...records, { id, published: data }] : records

  return records.map(item => {
    if (item !== record) return item
    if (action === 'draft') return { ...item, draft: data }
    if (action === 'publish' && (item.draft || data)) return { id, published: data ?? item.draft }
    if (action === 'archive' && item.published) return { id, draft: item.draft ?? item.published }
    if (action === 'delete') return null
    return item
  }).filter(Boolean)
}

function integer(value, min, max) {
  return /^\d+$/.test(String(value)) && Number(value) >= min && Number(value) <= max
}

export function parseCatalogItem(kind, fields, rows = []) {
  const get = name => String(fields.get(name) ?? '').trim()
  const title = get('title')

  if (kind === 'hangul') {
    const [text, sound, word, meaning, note] = ['text', 'sound', 'word', 'meaning', 'note'].map(get)
    const paths = get('paths').split(/\r?\n/).map(value => value.trim()).filter(Boolean)
    const isHangul = /^[\p{Script=Hangul}]+$/u
    if ([...text].length !== 1 || !isHangul.test(text)) return { error: 'Ô Chữ Hangul cần đúng một chữ Hàn, ví dụ: ㅠ.' }
    if (!isHangul.test(sound) || sound.length > 80) return { error: 'Ô Âm đọc cần viết bằng chữ Hàn, ví dụ: 유. Không nhập phiên âm Latin như yu.' }
    if (!isHangul.test(word) || word.length > 80) return { error: 'Ô Từ ví dụ cần một từ viết bằng chữ Hàn, ví dụ: 우유.' }
    if (!meaning || meaning.length > 140) return { error: 'Nhập nghĩa tiếng Việt, tối đa 140 ký tự.' }
    if (!note || note.length > 400) return { error: 'Nhập hướng dẫn viết bằng lời, tối đa 400 ký tự. Đường nét SVG nhập ở ô bên dưới.' }
    if (!paths.length || paths.some(path => !/^[Mm]\s*-?\d[MmZzLlHhVvCcSsQqTtAaEe0-9. ,+-]*$/.test(path))) {
      return { error: 'Cần ít nhất một đường dẫn SVG của nét viết, mỗi nét trên một dòng và bắt đầu bằng M.' }
    }
    const expected = expectedStrokeCount(text)
    if (expected !== null && paths.length !== expected) {
      return { error: `Chữ ${text} cần đúng ${expected} nét theo mẫu luyện viết.` }
    }
    return { data: { text, sound, word, meaning, note, paths } }
  }

  if (kind === 'recognition') {
    const mode = get('mode')
    const prompt = get('prompt')
    const explanation = get('explanation')
    const options = get('options').split(/\r?\n/).map(value => value.trim()).filter(Boolean)
    const correct = Number(get('correct')) - 1
    if (!title) return { error: 'Nhập tiêu đề.' }
    if (!['MEANING', 'LISTENING'].includes(mode)) return { error: 'Chọn kiểu câu hỏi.' }
    if (!prompt || prompt.length > 120) return { error: 'Nhập chữ hoặc âm tiếng Hàn cần nhận diện.' }
    if (!explanation || explanation.length > 400) return { error: 'Nhập giải thích, tối đa 400 ký tự.' }
    if (options.length < 2 || options.length > 6 || new Set(options).size !== options.length
      || options.some(option => option.length > 120) || !integer(get('correct'), 1, options.length)) {
      return { error: 'Cần 2–6 lựa chọn khác nhau và chọn đúng một đáp án.' }
    }
    return { data: { title, mode, prompt, explanation, options, correct } }
  }

  if (!title) return { error: 'Nhập tiêu đề.' }

  if (kind === 'shadowing') {
    const author = get('author')
    const videoId = get('videoId')
    const level = get('level')
    if (!level || level.length > 80) return { error: 'Nhập cấp độ video, tối đa 80 ký tự.' }
    if (!author || !/^[A-Za-z0-9_-]{11}$/.test(videoId) || !integer(get('end'), 1, 86400)) {
      return { error: 'Nhập nguồn video, mã YouTube 11 ký tự và thời điểm kết thúc tính bằng giây.' }
    }
    const end = Number(get('end'))
    const cues = rows.map(row => ({
      start: Number(row.start), korean: row.korean.trim(), romanization: row.romanization.trim(), meaning: row.meaning.trim(),
    }))
    if (!rows.length || rows.length > 200 || rows.some((row, i) => !integer(row.start, 0, end - 1)
      || !cues[i].korean || cues[i].korean.length > 300 || cues[i].meaning.length > 300
      || cues[i].romanization.length > 300 || (i > 0 && cues[i - 1].start >= cues[i].start))) {
      return { error: 'Cần 1–200 câu tiếng Hàn. Mốc phải tăng dần và nằm trước điểm kết thúc; nội dung mỗi câu tối đa 300 ký tự.' }
    }
    return { data: { title, author, videoId, level, end, cues } }
  }

  const level = get('level')
  const duration = get('duration')
  if (!['TOPIK I', 'TOPIK II'].includes(level) || !integer(duration, 1, 300)) {
    return { error: 'Chọn cấp độ và nhập thời lượng từ 1 đến 300 phút.' }
  }
  const questions = rows.map(row => ({
    section: row.section, prompt: row.prompt.trim(), options: (Array.isArray(row.options) ? row.options : row.options.split(/\r?\n/)).map(value => value.trim()).filter(Boolean),
    correct: Array.isArray(row.options) ? Number(row.correct) : Number(row.correct) - 1,
    ...(row.section === 'Nghe' ? { audio: row.source.trim() } : { korean: row.source.trim() }),
  }))
  if (!rows.length || rows.some((row, i) => {
    const item = questions[i]
    return !['Nghe', 'Đọc'].includes(item.section) || !item.prompt || !row.source.trim() || item.options.length < 2
      || item.options.length > 4 || item.options.some(option => !option)
      || new Set(item.options).size !== item.options.length
      || (Array.isArray(row.options)
        ? !Number.isInteger(Number(row.correct)) || Number(row.correct) < 0 || Number(row.correct) >= item.options.length
        : !integer(row.correct, 1, item.options.length))
  })) return { error: 'Mỗi câu cần đề bài, nội dung tiếng Hàn, 2–4 lựa chọn khác nhau và số thứ tự đáp án hợp lệ.' }

  return { data: { title, level, duration: Number(duration), questions } }
}
