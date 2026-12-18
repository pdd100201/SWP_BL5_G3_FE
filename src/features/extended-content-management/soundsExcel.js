import * as XLSX from 'xlsx'

export const soundsExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'hangul', label: 'Từ tiếng Hàn' },
  { key: 'meaning', label: 'Nghĩa tiếng Việt' },
  { key: 'group', label: 'Chủ đề từ vựng' },
  { key: 'romanization', label: 'Phiên âm' },
  { key: 'audioUrl', label: 'URL âm thanh' },
  { key: 'exampleKorean', label: 'Ví dụ tiếng Hàn' },
  { key: 'exampleMeaning', label: 'Nghĩa ví dụ' },
  { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống', 'mã âm'],
  hangul: ['hangul', 'từ tiếng hàn', 'âm tiết', 'ký tự'],
  meaning: ['meaning', 'nghĩa tiếng việt', 'nghĩa'],
  group: ['group', 'chủ đề từ vựng', 'chủ đề', 'nhóm âm', 'phân loại'],
  romanization: ['romanization', 'phiên âm'],
  audioUrl: ['audiourl', 'url âm thanh', 'liên kết âm thanh'],
  exampleKorean: ['examplekorean', 'ví dụ tiếng hàn', 'ví dụ'],
  exampleMeaning: ['examplemeaning', 'nghĩa ví dụ', 'bản dịch ví dụ'],
}

function text(value) { return String(value ?? '').trim() }
function readValue(row, names) {
  const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi')))
  return key ? text(row[key]) : ''
}
function dataOf(record) { return record?.draft ?? record?.published ?? {} }

export function parseSoundsWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'sounds') ?? workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [{ row: 2, column: '', message: 'Sheet không có dòng dữ liệu.' }] }

  const existingIds = new Set(existingRecords.map(record => record.id).filter(Boolean))
  const existingHangul = new Set(existingRecords.map(record => dataOf(record).hangul).filter(Boolean))
  const seenIds = new Set(); const seenHangul = new Set(); const items = []; const errors = []
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const rowNumber = index + 2
    const id = readValue(row, aliases.id); const hangul = readValue(row, aliases.hangul)
    const meaning = readValue(row, aliases.meaning); const group = readValue(row, aliases.group); const romanization = readValue(row, aliases.romanization)
    const audioUrl = readValue(row, aliases.audioUrl); const exampleKorean = readValue(row, aliases.exampleKorean); const exampleMeaning = readValue(row, aliases.exampleMeaning)
    const rowErrors = []; const add = (column, message) => rowErrors.push({ row: rowNumber, column, message })
    if (!id || !/^[a-z0-9-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ thường, số và dấu gạch ngang, tối đa 80 ký tự.')
    if (!hangul || !/^[\p{Script=Hangul}]+$/u.test(hangul) || hangul.length > 500) add('Hangul', 'Hangul bắt buộc, chỉ dùng ký tự tiếng Hàn, tối đa 500 ký tự.')
    if (!group || group.length > 80) add('Chủ đề từ vựng', 'Chủ đề bắt buộc và tối đa 80 ký tự.')
    if (meaning.length > 20000) add('Nghĩa tiếng Việt', 'Nghĩa tối đa 20.000 ký tự.')
    if (romanization.length > 255) add('Phiên âm', 'Phiên âm tối đa 255 ký tự.')
    if (audioUrl && !/^https?:\/\/[^\s]+$/i.test(audioUrl)) add('URL âm thanh', 'URL âm thanh phải bắt đầu bằng http:// hoặc https://.')
    if (exampleKorean && !exampleMeaning) add('Nghĩa ví dụ', 'Nhập nghĩa cho ví dụ.')
    if (!exampleKorean && exampleMeaning) add('Ví dụ tiếng Hàn', 'Nhập câu ví dụ tiếng Hàn.')
    if (seenIds.has(id)) add('ID', `ID ${id} bị lặp trong file.`)
    else if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    if (seenHangul.has(hangul)) add('Hangul', `Âm ${hangul} bị lặp trong file.`)
    else if (existingHangul.has(hangul)) add('Hangul', `Âm ${hangul} đã tồn tại trong Bảng âm.`)
    if (id) seenIds.add(id); if (hangul) seenHangul.add(hangul)
    errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ id, hangul, meaning, group, romanization, audioUrl, examples: exampleKorean ? [{ korean: exampleKorean, translation: exampleMeaning }] : [] })
  })
  return { items, errors }
}

export function exportSoundsWorkbook(records) {
  const rows = records.map(record => { const data = dataOf(record); return {
    ID: record.id ?? '', 'Từ tiếng Hàn': data.hangul ?? '', 'Nghĩa tiếng Việt': data.meaning ?? data.meaningVi ?? '', 'Chủ đề từ vựng': data.group ?? data.category ?? '', 'Phiên âm': data.romanization ?? '',
    'URL âm thanh': data.audioUrl ?? '', 'Ví dụ tiếng Hàn': data.examples?.map(example => example.korean).join('\n') ?? '', 'Nghĩa ví dụ': data.examples?.map(example => example.translation).join('\n') ?? '',
    'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
  } })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: soundsExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 30 }, { wch: 20 }, { wch: 28 }, { wch: 24 }, { wch: 20 }, { wch: 42 }, { wch: 36 }, { wch: 36 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Luyện phát âm'],
    ['Mỗi dòng là một từ vựng. ID phải duy nhất và dùng chữ thường, số, dấu gạch ngang.'],
    ['Chủ đề lấy từ dữ liệu hiện có; chủ đề mới có thể nhập trực tiếp.'],
    ['Ví dụ và nghĩa ví dụ phải đi cùng nhau. Dữ liệu nhập mới luôn tạo bản nháp.'],
    ['URL âm thanh nếu có phải bắt đầu bằng http:// hoặc https://. Dữ liệu nhập mới luôn tạo bản nháp.'],
  ])
  readme['!cols'] = [{ wch: 110 }]
  const result = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(result, sheet, 'Sounds'); XLSX.utils.book_append_sheet(result, readme, 'README')
  return result
}

export function downloadSoundsExport(records) { XLSX.writeFile(exportSoundsWorkbook(records), 'bang-am.xlsx') }
