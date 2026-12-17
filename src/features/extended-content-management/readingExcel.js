import * as XLSX from 'xlsx'

export const readingExcelColumns = [
  { key: 'id', label: 'ID' }, { key: 'title', label: 'Tiêu đề' }, { key: 'collectionCode', label: 'Mã bộ học' },
  { key: 'collectionTitle', label: 'Tên bộ học' }, { key: 'level', label: 'Cấp độ' }, { key: 'korean', label: 'Bài đọc tiếng Hàn' },
  { key: 'translation', label: 'Bản dịch' }, { key: 'questions', label: 'Câu hỏi JSON' }, { key: 'grammarItems', label: 'Ngữ pháp JSON' }, { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống'], title: ['title', 'tiêu đề'], collectionCode: ['collectioncode', 'mã bộ học'], collectionTitle: ['collectiontitle', 'tên bộ học'],
  level: ['level', 'cấp độ'], korean: ['korean', 'bài đọc tiếng hàn', 'bài đọc'], translation: ['translation', 'bản dịch'], questions: ['questions', 'câu hỏi json', 'câu hỏi'], grammarItems: ['grammaritems', 'ngữ pháp json', 'ngữ pháp'],
}
function text(value) { return String(value ?? '').trim() }
function readValue(row, names) { const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi'))); return key ? text(row[key]) : '' }
function dataOf(record) { return record?.draft ?? record?.published ?? {} }
function parseJson(value, fallback, column, row, errors) { if (!value) return fallback; try { const parsed = JSON.parse(value); if (!Array.isArray(parsed)) throw new Error(); return parsed } catch { errors.push({ row, column, message: `${column} phải là một mảng JSON hợp lệ.` }); return fallback } }

export function parseReadingWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' }); const sheetName = workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'reading') ?? workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' }); if (!rows.length) return { items: [], errors: [{ row: 2, column: '', message: 'Sheet không có dòng dữ liệu.' }] }
  const existingIds = new Set(existingRecords.map(record => record.id).filter(Boolean)); const existingTitles = new Set(existingRecords.map(record => dataOf(record).title).filter(Boolean).map(textValue => textValue.toLocaleLowerCase('vi')))
  const seenIds = new Set(); const seenTitles = new Set(); const items = []; const errors = []
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const rowNumber = index + 2; const id = readValue(row, aliases.id); const title = readValue(row, aliases.title); const collectionCode = readValue(row, aliases.collectionCode); const collectionTitle = readValue(row, aliases.collectionTitle); const level = Number(readValue(row, aliases.level)); const korean = readValue(row, aliases.korean); const translation = readValue(row, aliases.translation)
    const rowErrors = []; const add = (column, message) => rowErrors.push({ row: rowNumber, column, message }); const questions = parseJson(readValue(row, aliases.questions), [], 'Câu hỏi JSON', rowNumber, rowErrors); const grammarItems = parseJson(readValue(row, aliases.grammarItems), [], 'Ngữ pháp JSON', rowNumber, rowErrors)
    if (!id || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới, tối đa 80 ký tự.')
    if (!title || title.length > 200) add('Tiêu đề', 'Tiêu đề bắt buộc và tối đa 200 ký tự.')
    if (!collectionCode || !/^[A-Za-z0-9_-]{1,80}$/.test(collectionCode)) add('Mã bộ học', 'Mã bộ học bắt buộc và chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới.')
    if (!collectionTitle || collectionTitle.length > 200) add('Tên bộ học', 'Tên bộ học bắt buộc và tối đa 200 ký tự.')
    if (!Number.isInteger(level) || level < 1 || level > 6) add('Cấp độ', 'Cấp độ phải là số nguyên từ 1 đến 6.')
    if (!korean || korean.length > 50000) add('Bài đọc tiếng Hàn', 'Bài đọc tiếng Hàn bắt buộc và tối đa 50.000 ký tự.')
    if (translation.length > 50000) add('Bản dịch', 'Bản dịch tối đa 50.000 ký tự.')
    if (!questions.length || questions.length > 100) add('Câu hỏi JSON', 'Bài đọc cần từ 1 đến 100 câu hỏi.')
    questions.forEach((question, questionIndex) => {
      if (!question || typeof question !== 'object' || !text(question.prompt) || text(question.prompt).length > 4000) add('Câu hỏi JSON', `Câu hỏi ${questionIndex + 1} phải có prompt hợp lệ.`)
      const options = Array.isArray(question.options) ? question.options : []; const distinct = new Set(options.map(option => text(option)))
      if (options.length < 2 || options.length > 6 || options.some(option => !text(option)) || distinct.size !== options.length) add('Câu hỏi JSON', `Câu hỏi ${questionIndex + 1} cần 2–6 lựa chọn không trùng.`)
      if (!Number.isInteger(question.correct) || question.correct < 0 || question.correct >= options.length) add('Câu hỏi JSON', `Đáp án đúng của câu ${questionIndex + 1} không hợp lệ; dùng vị trí bắt đầu từ 0.`)
    })
    grammarItems.forEach((item, grammarIndex) => { if (!item || !/^[A-Za-z0-9_-]{1,80}$/.test(text(item.code))) add('Ngữ pháp JSON', `Mã ngữ pháp ở vị trí ${grammarIndex + 1} không hợp lệ.`) })
    if (seenIds.has(id)) add('ID', `ID ${id} bị lặp trong file.`); else if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    const titleKey = title.toLocaleLowerCase('vi'); if (seenTitles.has(titleKey)) add('Tiêu đề', `Tiêu đề ${title} bị lặp trong file.`); else if (existingTitles.has(titleKey)) add('Tiêu đề', `Tiêu đề ${title} đã tồn tại trong Bài đọc hiểu.`)
    if (id) seenIds.add(id); if (title) seenTitles.add(titleKey); errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ id, title, collectionCode, collectionTitle, korean, translation, questions, grammarItems, grammarCodes: grammarItems.map(item => item.code), grammarCode: grammarItems[0]?.code ?? '', grammarNote: grammarItems[0]?.note ?? '', level })
  })
  return { items, errors }
}

export function exportReadingWorkbook(records) {
  const rows = records.map(record => { const data = dataOf(record); return {
    ID: record.id ?? '', 'Tiêu đề': data.title ?? '', 'Mã bộ học': data.collectionCode ?? '', 'Tên bộ học': data.collectionTitle ?? '', 'Cấp độ': data.level ?? '', 'Bài đọc tiếng Hàn': data.korean ?? '', 'Bản dịch': data.translation ?? '', 'Câu hỏi JSON': JSON.stringify(data.questions ?? []), 'Ngữ pháp JSON': JSON.stringify(data.grammarItems ?? []), 'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
  } })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: readingExcelColumns.map(column => column.label) }); sheet['!cols'] = [{ wch: 30 }, { wch: 30 }, { wch: 26 }, { wch: 28 }, { wch: 10 }, { wch: 70 }, { wch: 70 }, { wch: 80 }, { wch: 50 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Bài đọc hiểu'],
    ['Mỗi dòng là một bài đọc. Câu hỏi JSON là mảng các object: [{"prompt":"...","options":["...","..."],"correct":0,"explanation":"..."}].'],
    ['correct bắt đầu từ 0: 0 là đáp án đầu tiên, 1 là đáp án thứ hai. Mỗi câu cần 2–6 lựa chọn không trùng.'],
    ['Ngữ pháp JSON là mảng: [{"code":"grammar-eun-neun","note":"Ghi chú"}]. Có thể để []. Dữ liệu nhập mới luôn tạo bản nháp.'],
  ])
  readme['!cols'] = [{ wch: 120 }]; const result = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(result, sheet, 'Reading'); XLSX.utils.book_append_sheet(result, readme, 'README'); return result
}
export function downloadReadingExport(records) { XLSX.writeFile(exportReadingWorkbook(records), 'bai-doc-hieu.xlsx') }
