import * as XLSX from 'xlsx'

export const pronunciationExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Tên chặng' },
  { key: 'collectionCode', label: 'Mã chuyên đề' },
  { key: 'collectionTitle', label: 'Tên chuyên đề' },
  { key: 'displayOrder', label: 'Thứ tự' },
  { key: 'soundCodes', label: 'Mã âm' },
  { key: 'description', label: 'Mô tả' },
  { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống', 'mã chặng'],
  title: ['title', 'tên chặng', 'tên bài phát âm'],
  collectionCode: ['collectioncode', 'mã chuyên đề', 'mã bộ học'],
  collectionTitle: ['collectiontitle', 'tên chuyên đề', 'tên bộ học'],
  displayOrder: ['displayorder', 'thứ tự', 'chặng số'],
  soundCodes: ['soundcodes', 'mã âm', 'mã các âm'],
  description: ['description', 'mô tả', 'mô tả chặng'],
}

function text(value) { return String(value ?? '').trim() }
function readValue(row, names) {
  const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi')))
  return key ? text(row[key]) : ''
}
function slug(value) {
  return text(value).toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
function itemData(record) { return record?.draft ?? record?.published ?? {} }

export function nextPronunciationId(title, collectionCode, existingRecords = [], reservedIds = new Set()) {
  const prefix = `pronunciation-${slug(collectionCode || title) || 'lesson'}-`
  const used = new Set([...existingRecords.map(record => record.id), ...reservedIds])
  let sequence = 1
  let id = `${prefix}${String(sequence).padStart(3, '0')}`
  while (used.has(id)) { sequence += 1; id = `${prefix}${String(sequence).padStart(3, '0')}` }
  return id
}

function rowError(row, column, message) { return { row, column, message } }

export function parsePronunciationWorkbook(arrayBuffer, existingRecords = [], publishedSounds = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'pronunciation') ?? workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [rowError(0, '', 'File không có sheet dữ liệu.')] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [rowError(2, '', 'Sheet không có dòng dữ liệu.')] }

  const existingIds = new Set(existingRecords.map(record => record.id).filter(Boolean))
  const existingKeys = new Set(existingRecords.map(record => {
    const data = itemData(record)
    return `${data.collectionCode}|${[...(data.soundCodes ?? [])].join(';')}`
  }))
  const soundIds = new Set(publishedSounds.map(record => record.id ?? record.code).filter(Boolean))
  const seenIds = new Set()
  const seenKeys = new Set()
  const items = []
  const errors = []

  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const rowNumber = index + 2
    const id = readValue(row, aliases.id)
    const title = readValue(row, aliases.title)
    const collectionCode = readValue(row, aliases.collectionCode)
    const collectionTitle = readValue(row, aliases.collectionTitle)
    const displayOrderValue = readValue(row, aliases.displayOrder)
    const displayOrder = Number(displayOrderValue)
    const soundCodes = readValue(row, aliases.soundCodes).split(/[;\n,]/).map(text).filter(Boolean)
    const description = readValue(row, aliases.description)
    const rowErrors = []
    const add = (column, message) => rowErrors.push(rowError(rowNumber, column, message))

    if (!id || !/^[a-z0-9-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ thường, số và dấu gạch ngang, tối đa 80 ký tự.')
    if (!title || title.length > 200) add('Tên chặng', 'Tên chặng bắt buộc và tối đa 200 ký tự.')
    if (!collectionCode || !/^[A-Za-z0-9_-]{1,80}$/.test(collectionCode)) add('Mã chuyên đề', 'Mã chuyên đề bắt buộc và chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới.')
    if (!collectionTitle || collectionTitle.length > 200) add('Tên chuyên đề', 'Tên chuyên đề bắt buộc và tối đa 200 ký tự.')
    if (!Number.isInteger(displayOrder) || displayOrder < 1 || displayOrder > 999) add('Thứ tự', 'Thứ tự phải là số nguyên từ 1 đến 999.')
    if (!soundCodes.length || soundCodes.length > 200) add('Mã âm', 'Phải có từ 1 đến 200 mã âm.')
    if (new Set(soundCodes).size !== soundCodes.length) add('Mã âm', 'Các mã âm trong cùng một dòng không được trùng nhau.')
    if (soundIds.size && soundCodes.some(code => !soundIds.has(code))) add('Mã âm', 'Có mã âm chưa tồn tại hoặc chưa được công bố trong Bảng âm.')
    if (description.length > 20000) add('Mô tả', 'Mô tả tối đa 20.000 ký tự.')
    if (seenIds.has(id)) add('ID', `ID ${id} bị lặp trong file.`)
    else if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    const key = `${collectionCode}|${soundCodes.join(';')}`
    if (seenKeys.has(key)) add('Mã âm', 'Chặng có cùng chuyên đề và tập mã âm bị lặp trong file.')
    else if (existingKeys.has(key)) add('Mã âm', 'Chặng có cùng chuyên đề và tập mã âm đã tồn tại.')
    if (id) seenIds.add(id)
    if (collectionCode && soundCodes.length) seenKeys.add(key)
    errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ id, title, collectionCode, collectionTitle, displayOrder, soundCodes, description })
  })
  return { items, errors }
}

export function exportPronunciationWorkbook(records) {
  const rows = records.map(record => {
    const data = itemData(record)
    return {
      ID: record.id ?? '',
      'Tên chặng': data.title ?? '',
      'Mã chuyên đề': data.collectionCode ?? '',
      'Tên chuyên đề': data.collectionTitle ?? '',
      'Thứ tự': data.displayOrder ?? '',
      'Mã âm': (data.soundCodes ?? []).join(';'),
      'Mô tả': data.description ?? '',
      'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
    }
  })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: pronunciationExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 34 }, { wch: 26 }, { wch: 28 }, { wch: 28 }, { wch: 10 }, { wch: 56 }, { wch: 50 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Lộ trình phát âm'],
    ['Mỗi dòng là một chặng phát âm. Dùng dấu ; để phân tách các mã âm.'],
    ['ID dùng mẫu pronunciation-{collection-slug}-{sequence-3-digit}, ví dụ pronunciation-basic-001.'],
    ['Mã âm phải tồn tại và đã được công bố trong Bảng âm. Không nhập trùng ID hoặc mã âm.'],
    ['Trạng thái chỉ dùng khi xuất dữ liệu; dữ liệu nhập mới luôn tạo bản nháp.'],
  ])
  readme['!cols'] = [{ wch: 110 }]
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Pronunciation')
  XLSX.utils.book_append_sheet(workbook, readme, 'README')
  return workbook
}

export function downloadPronunciationExport(records) {
  XLSX.writeFile(exportPronunciationWorkbook(records), 'lo-trinh-phat-am.xlsx')
}
