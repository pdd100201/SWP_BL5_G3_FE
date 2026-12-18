import * as XLSX from 'xlsx'

export const grammarExcelColumns = [
  { key: 'id', label: 'ID' }, { key: 'title', label: 'Tiêu đề' }, { key: 'level', label: 'Cấp độ' },
  { key: 'category', label: 'Phân loại' }, { key: 'pattern', label: 'Mẫu câu' }, { key: 'explanation', label: 'Giải thích' },
  { key: 'romanization', label: 'Phiên âm' }, { key: 'audioUrl', label: 'URL âm thanh' }, { key: 'examples', label: 'Ví dụ JSON' }, { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống'], title: ['title', 'tiêu đề'], level: ['level', 'cấp độ'], category: ['category', 'phân loại'],
  pattern: ['pattern', 'mẫu câu'], explanation: ['explanation', 'giải thích'], romanization: ['romanization', 'phiên âm'],
  audioUrl: ['audiourl', 'url âm thanh', 'audio url'], examples: ['examples', 'ví dụ json', 'ví dụ'],
}
const text = value => String(value ?? '').trim()
function read(row, names) { const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi'))); return key ? text(row[key]) : '' }
function json(value, row, errors) {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    if (!Array.isArray(parsed) || parsed.some(item => !item || typeof item !== 'object' || !text(item.korean) || !text(item.translation))) throw new Error()
    return parsed.map(item => ({ korean: text(item.korean), translation: text(item.translation) }))
  } catch { errors.push({ row, column: 'Ví dụ JSON', message: 'Ví dụ JSON phải là mảng [{"korean":"...","translation":"..."}].' }); return [] }
}

export function parseGrammarWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' }); const sheet = workbook.Sheets[workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'grammar') ?? workbook.SheetNames[0]]
  if (!sheet) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' }); const existing = new Set(existingRecords.map(record => record.id)); const items = []; const errors = []
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const rowNumber = index + 2; const item = { id: read(row, aliases.id), title: read(row, aliases.title), hangul: read(row, aliases.title), level: Number(read(row, aliases.level)), category: read(row, aliases.category), pattern: read(row, aliases.pattern), explanation: read(row, aliases.explanation), romanization: read(row, aliases.romanization), audioUrl: read(row, aliases.audioUrl), examples: [] }
    const add = (column, message) => errors.push({ row: rowNumber, column, message })
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(item.id)) add('ID', 'ID bắt buộc, chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới.')
    if (existing.has(item.id)) add('ID', `ID ${item.id} đã tồn tại trong hệ thống.`)
    if (!item.title) add('Tiêu đề', 'Tiêu đề bắt buộc.')
    if (!Number.isInteger(item.level) || item.level < 1 || item.level > 6) add('Cấp độ', 'Cấp độ phải từ 1 đến 6.')
    if (!item.category) add('Phân loại', 'Phân loại bắt buộc.')
    if (!item.pattern) add('Mẫu câu', 'Mẫu câu bắt buộc.')
    item.examples = json(read(row, aliases.examples), rowNumber, errors)
    if (!errors.some(error => error.row === rowNumber)) items.push(item)
  })
  return { items, errors }
}

export function exportGrammarWorkbook(records) {
  const rows = records.map(record => { const data = record.draft ?? record.published ?? {}; return { ID: record.id ?? '', 'Tiêu đề': data.title ?? '', 'Cấp độ': data.level ?? '', 'Phân loại': data.category ?? '', 'Mẫu câu': data.pattern ?? '', 'Giải thích': data.explanation ?? '', 'Phiên âm': data.romanization ?? '', 'URL âm thanh': data.audioUrl ?? '', 'Ví dụ JSON': JSON.stringify(data.examples ?? []), 'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố' } })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: grammarExcelColumns.map(column => column.label) }); sheet['!cols'] = grammarExcelColumns.map(column => ({ wch: column.key === 'examples' || column.key === 'explanation' ? 55 : 24 }))
  const readme = XLSX.utils.aoa_to_sheet([['Hướng dẫn nhập Ngữ pháp'], ['Mỗi dòng là một chủ điểm ngữ pháp.'], ['Ví dụ JSON: [{"korean":"학교에 가요.","translation":"Tôi đi đến trường."}]'], ['Dữ liệu nhập mới luôn tạo bản nháp.']]); readme['!cols'] = [{ wch: 110 }]
  const output = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(output, sheet, 'Grammar'); XLSX.utils.book_append_sheet(output, readme, 'README'); return output
}

export function downloadGrammarExport(records) { XLSX.writeFile(exportGrammarWorkbook(records), 'ngu-phap-tieng-han.xlsx') }
