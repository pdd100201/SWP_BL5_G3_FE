import * as XLSX from 'xlsx'

// Moi tro choi co bo cot rieng. Chon mau theo ma tro truoc khi doc du lieu.
export const gameBoxExcelColumns = {
  word_match: ['ID', 'Từ tiếng Hàn', 'Nghĩa tiếng Việt'],
  hangul_block: ['ID', 'Nghĩa tiếng Việt', 'Khối âm tiết'],
  audio_snap: ['ID', 'Từ cần nghe', 'Nghĩa tiếng Việt', 'Lựa chọn âm tiết 1', 'Lựa chọn âm tiết 2', 'Đáp án đúng'],
  sentence_domino: ['ID', 'Đề bài', 'Thẻ từ đúng thứ tự', 'Giải thích'],
}

const aliases = {
  id: ['id', 'mã', 'mã câu hỏi'],
  korean: ['từ tiếng hàn', 'korean', 'từ hàn'], meaning: ['nghĩa tiếng việt', 'nghĩa', 'meaning'],
  syllables: ['khối âm tiết', 'syllables', 'âm tiết'], word: ['từ cần nghe', 'word', 'từ'],
  firstOptions: ['lựa chọn âm tiết 1', 'âm tiết 1', 'first options'], secondOptions: ['lựa chọn âm tiết 2', 'âm tiết 2', 'second options'], answer: ['đáp án đúng', 'answer'],
  prompt: ['đề bài', 'prompt', 'câu hỏi'], correct: ['thẻ từ đúng thứ tự', 'đáp án', 'correct'], note: ['giải thích', 'note', 'ghi chú'],
}

// Giu lai gia tri so 0 khi chuyen o Excel sang chuoi.
function text(value) { return String(value ?? '').trim() }
// Tim du lieu cua mot truong theo cac ten cot duoc ho tro.
function get(row, key) { const names = aliases[key] ?? [key]; const header = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi'))); return header ? text(row[header]) : '' }
// Tach danh sach trong mot o va bo cac phan tu rong.
function split(value) { return value.split(/[,\n]+/).map(item => item.trim()).filter(Boolean) }
// Doc tung am tiet va cac Jamo thanh phan tu noi dung o Excel.
function parseSyllables(value) { return value.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => { const [char, rawJamos] = line.split('='); return { char: text(char), jamos: split(rawJamos ?? '') } }) }

// Chi lay truong noi dung cua tro choi de phat hien cau hoi giong nhau du khac ID.
function questionData(gameId, question) {
  if (gameId === 'word_match') return { korean: text(question.korean), meaning: text(question.meaning) }
  if (gameId === 'hangul_block') return { meaning: text(question.meaning), syllables: (question.syllables ?? []).map(item => ({ char: text(item.char), jamos: item.jamos ?? [] })) }
  if (gameId === 'audio_snap') return { word: text(question.word), meaning: text(question.meaning), firstOptions: question.firstOptions ?? [], secondOptions: question.secondOptions ?? [], answer: question.answer ?? [] }
  return { prompt: text(question.prompt), correct: question.correct ?? [], note: text(question.note) }
}

// Can sua truoc khi nhap / Dong loi: Kiem tra tung dong theo luat cua tro va gan loi voi so dong tren tep.
function validate(row, gameId, rowNumber) {
  const id = get(row, 'id'); const errors = []; const add = message => errors.push({ row: rowNumber, column: '', message })
  if (id && !/^[a-z0-9][a-z0-9_-]{2,80}$/i.test(id)) add('ID chỉ được chứa chữ, số, dấu gạch ngang hoặc gạch dưới.')
  let data
  if (gameId === 'word_match') {
    data = { korean: get(row, 'korean'), meaning: get(row, 'meaning') }
    if (!data.korean || !data.meaning) add('Cần nhập Từ tiếng Hàn và Nghĩa tiếng Việt.')
  } else if (gameId === 'hangul_block') {
    data = { meaning: get(row, 'meaning'), syllables: parseSyllables(get(row, 'syllables')) }
    if (!data.meaning || !data.syllables.length || data.syllables.some(item => !item.char || item.jamos.length < 2)) add('Khối âm tiết phải có dạng 마=ㅁ,ㅏ, mỗi khối một dòng.')
  } else if (gameId === 'audio_snap') {
    data = { word: get(row, 'word'), meaning: get(row, 'meaning'), firstOptions: split(get(row, 'firstOptions')), secondOptions: split(get(row, 'secondOptions')), answer: split(get(row, 'answer')) }
    if (!data.word || !data.meaning || data.firstOptions.length < 2 || data.secondOptions.length < 2 || data.answer.length !== 2 || !data.firstOptions.includes(data.answer[0]) || !data.secondOptions.includes(data.answer[1])) add('Cần từ, nghĩa, tối thiểu 2 lựa chọn mỗi âm tiết và đáp án đúng hợp lệ.')
  } else {
    data = { prompt: get(row, 'prompt'), correct: get(row, 'correct').split(/\s+/).filter(Boolean), note: get(row, 'note') }
    if (!data.prompt || data.correct.length < 2 || !data.note) add('Cần Đề bài, tối thiểu 2 thẻ từ đúng thứ tự và Giải thích.')
  }
  return { id, data, errors }
}

// Quan ly Game Box > Xem truoc nhap Excel: Doc trang tinh dau tien va tra rieng danh sach hop le cung cac loi de xem truoc.
export function parseGameBoxWorkbook(arrayBuffer, gameId, existingQuestions = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' }); const sheetName = workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' }); if (!rows.length) return { items: [], errors: [{ row: 2, column: '', message: 'Sheet không có dòng dữ liệu.' }] }
  // Khoi tao tu kho cau hoi cu, sau do them tung dong hop le de bat ca trung lap trong tep.
  const items = []; const errors = []; const seenIds = new Set(existingQuestions.map(item => item.id)); const seenContent = new Set(existingQuestions.map(item => JSON.stringify(questionData(gameId, item))))
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const result = validate(row, gameId, index + 2); errors.push(...result.errors)
    if (result.errors.length) return
    const fingerprint = JSON.stringify(result.data)
    if (result.id && seenIds.has(result.id)) errors.push({ row: index + 2, column: 'ID', message: `ID ${result.id} đã tồn tại.` })
    else if (seenContent.has(fingerprint)) errors.push({ row: index + 2, column: '', message: 'Nội dung đã tồn tại trong ngân hàng câu hỏi hoặc bị trùng trong file.' })
    else { if (result.id) seenIds.add(result.id); seenContent.add(fingerprint); items.push({ id: result.id, ...result.data }) }
  })
  return { items, errors }
}
