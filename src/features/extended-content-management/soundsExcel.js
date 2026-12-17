import * as XLSX from 'xlsx'

export const soundsExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'hangul', label: 'Hangul' },
  { key: 'group', label: 'Nhóm âm' },
  { key: 'romanization', label: 'Phiên âm' },
  { key: 'audioUrl', label: 'URL âm thanh' },
  { key: 'guidance', label: 'Mô tả cách phát âm' },
  { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống', 'mã âm'],
  hangul: ['hangul', 'âm tiết', 'ký tự'],
  group: ['group', 'nhóm âm', 'phân loại'],
  romanization: ['romanization', 'phiên âm'],
  audioUrl: ['audiourl', 'url âm thanh', 'liên kết âm thanh'],
  guidance: ['guidance', 'mô tả cách phát âm', 'mô tả'],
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
    const group = readValue(row, aliases.group); const romanization = readValue(row, aliases.romanization)
    const audioUrl = readValue(row, aliases.audioUrl); const guidance = readValue(row, aliases.guidance)
    const rowErrors = []; const add = (column, message) => rowErrors.push({ row: rowNumber, column, message })
    if (!id || !/^[a-z0-9-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ thường, số và dấu gạch ngang, tối đa 80 ký tự.')
    if (!hangul || !/^[\p{Script=Hangul}]+$/u.test(hangul) || hangul.length > 500) add('Hangul', 'Hangul bắt buộc, chỉ dùng ký tự tiếng Hàn, tối đa 500 ký tự.')
    if (!group || group.length > 80) add('Nhóm âm', 'Nhóm âm bắt buộc và tối đa 80 ký tự.')
    if (romanization.length > 255) add('Phiên âm', 'Phiên âm tối đa 255 ký tự.')
    if (audioUrl && !/^https?:\/\/[^\s]+$/i.test(audioUrl)) add('URL âm thanh', 'URL âm thanh phải bắt đầu bằng http:// hoặc https://.')
    if (guidance.length > 20000) add('Mô tả cách phát âm', 'Mô tả tối đa 20.000 ký tự.')
    if (seenIds.has(id)) add('ID', `ID ${id} bị lặp trong file.`)
    else if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    if (seenHangul.has(hangul)) add('Hangul', `Âm ${hangul} bị lặp trong file.`)
    else if (existingHangul.has(hangul)) add('Hangul', `Âm ${hangul} đã tồn tại trong Bảng âm.`)
    if (id) seenIds.add(id); if (hangul) seenHangul.add(hangul)
    errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ id, hangul, group, romanization, audioUrl, guidance })
  })
  return { items, errors }
}

export function exportSoundsWorkbook(records) {
  const rows = records.map(record => { const data = dataOf(record); return {
    ID: record.id ?? '', Hangul: data.hangul ?? '', 'Nhóm âm': data.group ?? '', 'Phiên âm': data.romanization ?? '',
    'URL âm thanh': data.audioUrl ?? '', 'Mô tả cách phát âm': data.guidance ?? '',
    'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
  } })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: soundsExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 30 }, { wch: 16 }, { wch: 22 }, { wch: 20 }, { wch: 42 }, { wch: 56 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Bảng âm'],
    ['Mỗi dòng là một âm trong Bảng âm. ID phải duy nhất và dùng chữ thường, số, dấu gạch ngang.'],
    ['Hangul phải là ký tự tiếng Hàn. Không nhập trùng Hangul trong file hoặc với dữ liệu hiện có.'],
    ['URL âm thanh nếu có phải bắt đầu bằng http:// hoặc https://. Dữ liệu nhập mới luôn tạo bản nháp.'],
  ])
  readme['!cols'] = [{ wch: 110 }]
  const result = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(result, sheet, 'Sounds'); XLSX.utils.book_append_sheet(result, readme, 'README')
  return result
}

export function downloadSoundsExport(records) { XLSX.writeFile(exportSoundsWorkbook(records), 'bang-am.xlsx') }
