import * as XLSX from 'xlsx'
import { practiceLetters } from '../hangul/index.js'

export const hangulExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'text', label: 'Chữ cái', aliases: ['chữ', 'hangul', 'text'] },
  { key: 'sound', label: 'Âm', aliases: ['âm đọc', 'sound', 'pronunciation'] },
  { key: 'word', label: 'Từ vựng', aliases: ['từ', 'từ minh họa', 'word'] },
  { key: 'meaning', label: 'Nghĩa', aliases: ['meaning'] },
  { key: 'note', label: 'Ghi chú', aliases: ['mô tả', 'note', 'description'] },
  { key: 'status', label: 'Trạng thái', aliases: ['status'] },
]

const headerAliases = Object.fromEntries(hangulExcelColumns.flatMap(column => [
  [column.label.toLocaleLowerCase('vi'), column.key],
  ...(column.aliases ?? []).map(alias => [alias, column.key]),
]))

function valueOf(row, key) {
  const entry = Object.entries(row).find(([header]) => headerAliases[header.trim().toLocaleLowerCase('vi')] === key)
  return entry ? String(entry[1] ?? '').trim() : ''
}

function validateRow(row, rowNumber) {
  const text = valueOf(row, 'text')
  const sound = valueOf(row, 'sound')
  const word = valueOf(row, 'word')
  const meaning = valueOf(row, 'meaning')
  const note = valueOf(row, 'note')
  const letter = practiceLetters.find(item => item.text === text)
  const isHangul = /^[\p{Script=Hangul}]+$/u
  const errors = []
  const add = (column, message) => errors.push({ row: rowNumber, column, message })

  if (!text || !letter || [...text].length !== 1 || !isHangul.test(text)) add('Chữ cái', 'Phải là một chữ Hangul có trong mẫu luyện viết.')
  if (!sound || !isHangul.test(sound) || sound.length > 80) add('Âm', 'Phải nhập âm đọc bằng chữ Hàn, tối đa 80 ký tự.')
  if (!word || !isHangul.test(word) || word.length > 80) add('Từ vựng', 'Phải nhập từ minh họa bằng chữ Hàn, tối đa 80 ký tự.')
  if (!meaning || meaning.length > 140) add('Nghĩa', 'Phải nhập nghĩa tiếng Việt, tối đa 140 ký tự.')
  if (!note || note.length > 400) add('Ghi chú', 'Phải nhập ghi chú, tối đa 400 ký tự.')

  return {
    item: letter ? { text, sound, word, meaning, note, paths: letter.paths ?? [] } : null,
    errors: errors.map(error => ({ ...error, row: rowNumber })),
  }
}

export function parseHangulWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [{ row: 2, column: '', message: 'Sheet không có dòng dữ liệu.' }] }

  const items = []
  const errors = []
  const seen = new Set()
  const existingTexts = new Set(existingRecords.map(record => (record.draft ?? record.published)?.text).filter(Boolean))
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => String(value ?? '').trim())) return
    const result = validateRow(row, index + 2)
    errors.push(...result.errors)
    if (result.item && !result.errors.length) {
      if (existingTexts.has(result.item.text)) errors.push({ row: index + 2, column: 'Chữ cái', message: `Chữ ${result.item.text} đã tồn tại trong ngân hàng.` })
      else if (seen.has(result.item.text)) errors.push({ row: index + 2, column: 'Chữ cái', message: `Chữ ${result.item.text} bị lặp trong file.` })
      else {
        seen.add(result.item.text)
        items.push(result.item)
      }
    }
  })
  return { items, errors }
}

export function exportHangulWorkbook(records) {
  const rows = records.map(record => {
    const item = record.draft ?? record.published ?? {}
    return {
      ID: record.id,
      'Chữ cái': item.text ?? '',
      Âm: item.sound ?? '',
      'Từ vựng': item.word ?? '',
      'Nghĩa': item.meaning ?? '',
      'Ghi chú': item.note ?? '',
      'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
    }
  })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: hangulExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 14 }, { wch: 18 }, { wch: 24 }, { wch: 42 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập ngân hàng chữ Hangul'],
    ['Chỉ sửa các cột Chữ cái, Âm, Từ vựng, Nghĩa và Ghi chú.'],
    ['Mỗi chữ cái phải là một ký tự Hangul có trong mẫu luyện viết.'],
    ['Không nhập trùng Chữ cái trong cùng một file.'],
    ['ID và Trạng thái chỉ dùng khi xuất dữ liệu, không cần nhập lại.'],
  ])
  readme['!cols'] = [{ wch: 100 }]
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Hangul')
  XLSX.utils.book_append_sheet(workbook, readme, 'README')
  return workbook
}

export function downloadHangulTemplate() {
  const workbook = exportHangulWorkbook([{ id: '', published: { text: 'ㅏ', sound: '아', word: '아기', meaning: 'Em bé', note: 'Nguyên âm cơ bản.' } }])
  XLSX.writeFile(workbook, 'mau-ngan-hang-hangul.xlsx')
}

export function downloadHangulExport(records) {
  XLSX.writeFile(exportHangulWorkbook(records), 'ngan-hang-hangul.xlsx')
}
