export const gameBoxDefinitions = {
  word_match: { label: 'Dọn Bàn Từ Vựng', description: 'Ghép từ tiếng Hàn với nghĩa tiếng Việt.', icon: '▦', fields: ['korean', 'meaning'] },
  hangul_block: { label: 'Lắp Khối Hangul', description: 'Chọn Jamo theo thứ tự để lắp đúng khối âm tiết.', icon: '⊞', fields: ['meaning', 'syllables'] },
  audio_snap: { label: 'Bắt Đúng Âm Tiết', description: 'Nghe từ và chọn đúng hai âm tiết.', icon: '◉', fields: ['word', 'meaning', 'firstOptions', 'secondOptions', 'answer'] },
  sentence_domino: { label: 'Xếp Gạch Câu Ngắn', description: 'Sắp xếp thẻ từ thành câu tiếng Hàn đúng.', icon: '☰', fields: ['prompt', 'correct', 'note'] },
}

const defaults = {
  word_match: [
    { id: 'word-001', korean: '학교', meaning: 'Trường học' },
    { id: 'word-002', korean: '선생님', meaning: 'Giáo viên' },
    { id: 'word-003', korean: '학생', meaning: 'Học sinh' },
    { id: 'word-004', korean: '친구', meaning: 'Bạn bè' },
    { id: 'word-005', korean: '사과', meaning: 'Quả táo' },
    { id: 'word-006', korean: '물', meaning: 'Nước' },
  ],
  hangul_block: [
    { id: 'block-001', meaning: 'Trái tim / Tấm lòng', syllables: [{ char: '마', jamos: ['ㅁ', 'ㅏ'] }, { char: '음', jamos: ['ㅇ', 'ㅡ', 'ㅁ'] }] },
    { id: 'block-002', meaning: 'Trường học', syllables: [{ char: '학', jamos: ['ㅎ', 'ㅏ', 'ㄱ'] }, { char: '교', jamos: ['ㄱ', 'ㅛ'] }] },
    { id: 'block-003', meaning: 'Bạn bè', syllables: [{ char: '친', jamos: ['ㅊ', 'ㅣ', 'ㄴ'] }, { char: '구', jamos: ['ㄱ', 'ㅜ'] }] },
  ],
  audio_snap: [
    { id: 'audio-001', word: '학교', meaning: 'Trường học', firstOptions: ['학', '악', '한'], secondOptions: ['교', '꾜', '고'], answer: ['학', '교'] },
    { id: 'audio-002', word: '사과', meaning: 'Quả táo', firstOptions: ['사', '싸', '서'], secondOptions: ['과', '고', '궈'], answer: ['사', '과'] },
    { id: 'audio-003', word: '친구', meaning: 'Bạn bè', firstOptions: ['친', '진', '천'], secondOptions: ['구', '쿠', '고'], answer: ['친', '구'] },
  ],
  sentence_domino: [
    { id: 'sentence-001', prompt: 'Tôi uống cà phê ở quán cà phê.', correct: ['저는', '카페에서', '커피를', '마셔요'], note: 'Chủ ngữ + địa điểm + tân ngữ + động từ.' },
    { id: 'sentence-002', prompt: 'Tôi học tiếng Hàn.', correct: ['저는', '한국어를', '공부해요'], note: 'Chủ ngữ + tân ngữ + động từ.' },
    { id: 'sentence-003', prompt: 'Bạn tôi đến trường.', correct: ['친구가', '학교에', '가요'], note: 'Chủ ngữ + nơi đến + động từ.' },
  ],
}

const keyFor = gameId => `dami-game-box-questions:${gameId}`

// Chuan hoa cau hoi da luu theo cau truc cua tung tro truoc khi hien thi.
function normalizeQuestion(gameId, question) {
  if (!question || typeof question !== 'object') return question
  if (gameId !== 'hangul_block') return question
  if (Array.isArray(question.syllables)) return question
  const syllables = String(question.syllables ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const [char, rawJamos] = line.split('=')
    return { char: char?.trim() ?? '', jamos: (rawJamos ?? '').split(/[,,\s]+/).map(value => value.trim()).filter(Boolean) }
  })
  return { ...question, syllables }
}

// Quan ly Game Box > Noi dung cau hoi: Doc kho cau hoi trong localStorage cua trinh duyet theo ma tro choi.
export function readGameBoxQuestions(gameId) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyFor(gameId)) || 'null')
    return Array.isArray(saved) ? saved.map(question => normalizeQuestion(gameId, question)) : structuredClone(defaults[gameId] ?? [])
  } catch { return structuredClone(defaults[gameId] ?? []) }
}

// Quan ly Game Box > Luu cau hoi: Luu cau hoi tren trinh duyet, khong ghi vao phien choi tren may chu.
export function saveGameBoxQuestions(gameId, questions) {
  localStorage.setItem(keyFor(gameId), JSON.stringify(questions))
  window.dispatchEvent(new CustomEvent('dami-game-box-questions-changed', { detail: { gameId } }))
}

// Sinh ma cau hoi theo tro choi va doi chieu voi cac ma dang co.
export function createGameBoxQuestionId(gameId, questions) {
  const prefix = { word_match: 'word', hangul_block: 'block', audio_snap: 'audio', sentence_domino: 'sentence' }[gameId] ?? 'question'
  return `${prefix}-${String(questions.length + 1).padStart(3, '0')}-${Date.now().toString(36)}`
}
