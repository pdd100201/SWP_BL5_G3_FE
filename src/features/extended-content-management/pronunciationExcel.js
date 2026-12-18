import * as XLSX from 'xlsx'

export const pronunciationExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Tên chặng' },
  { key: 'collectionCode', label: 'Mã chuyên đề' },
  { key: 'collectionTitle', label: 'Tên chuyên đề' },
  { key: 'displayOrder', label: 'Thứ tự' },
  { key: 'hangul', label: 'Âm tiếng Hàn' },
  { key: 'romanization', label: 'Phiên âm' },
  { key: 'guidance', label: 'Ghi chú phát âm' },
  { key: 'description', label: 'Mô tả' },
  { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống', 'mã chặng'],
  title: ['title', 'tên chặng', 'tên bài phát âm'],
  collectionCode: ['collectioncode', 'mã chuyên đề', 'mã bộ học'],
  collectionTitle: ['collectiontitle', 'tên chuyên đề', 'tên bộ học'],
  displayOrder: ['displayorder', 'thứ tự', 'chặng số'],
  hangul: ['hangul', 'âm tiếng hàn', 'âm tiếng han', 'âm'],
  romanization: ['romanization', 'phiên âm', 'phien am'],
  guidance: ['guidance', 'ghi chú phát âm', 'ghi chu phat am'],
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

export function parsePronunciationWorkbook(arrayBuffer, existingRecords = [], _publishedSounds = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'pronunciation') ?? workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [rowError(0, '', 'File không có sheet dữ liệu.')] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [rowError(2, '', 'Sheet không có dòng dữ liệu.')] }

  const existingIds = new Set(existingRecords.map(record => record.id).filter(Boolean))
  const existingKeys = new Set(existingRecords.map(record => {
    const data = itemData(record)
    return `${data.collectionCode}|${data.title}`
  }))
  const items = []
  const errors = []

  const groups = new Map()
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    const rowNumber = index + 2
    const id = readValue(row, aliases.id)
    const title = readValue(row, aliases.title)
    const collectionCode = readValue(row, aliases.collectionCode)
    const collectionTitle = readValue(row, aliases.collectionTitle)
    const displayOrderValue = readValue(row, aliases.displayOrder)
    const displayOrder = Number(displayOrderValue)
    const hangul = readValue(row, aliases.hangul)
    const romanization = readValue(row, aliases.romanization)
    const guidance = readValue(row, aliases.guidance)
    const description = readValue(row, aliases.description)
    const rowErrors = []
    const add = (column, message) => rowErrors.push(rowError(rowNumber, column, message))

    if (!id || !/^[a-z0-9-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ thường, số và dấu gạch ngang, tối đa 80 ký tự.')
    if (!title || title.length > 200) add('Tên chặng', 'Tên chặng bắt buộc và tối đa 200 ký tự.')
    if (!collectionCode || !/^[A-Za-z0-9_-]{1,80}$/.test(collectionCode)) add('Mã chuyên đề', 'Mã chuyên đề bắt buộc và chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới.')
    if (!collectionTitle || collectionTitle.length > 200) add('Tên chuyên đề', 'Tên chuyên đề bắt buộc và tối đa 200 ký tự.')
    if (!Number.isInteger(displayOrder) || displayOrder < 1 || displayOrder > 999) add('Thứ tự', 'Thứ tự phải là số nguyên từ 1 đến 999.')
    if (!hangul || hangul.length > 200) add('Âm tiếng Hàn', 'Âm tiếng Hàn bắt buộc và tối đa 200 ký tự.')
    if (romanization.length > 200) add('Phiên âm', 'Phiên âm tối đa 200 ký tự.')
    if (guidance.length > 1000) add('Ghi chú phát âm', 'Ghi chú phát âm tối đa 1.000 ký tự.')
    if (description.length > 20000) add('Mô tả', 'Mô tả tối đa 20.000 ký tự.')
    if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    const key = `${collectionCode}|${title}`
    if (existingKeys.has(key)) add('Tên chặng', 'Chặng có cùng chuyên đề và tên đã tồn tại.')
    if (!rowErrors.length) {
      const group = groups.get(id) ?? { id, title, collectionCode, collectionTitle, displayOrder, description, sounds: [] }
      group.sounds.push({ hangul, romanization, guidance })
      groups.set(id, group)
    }
    errors.push(...rowErrors)
  })
  for (const item of groups.values()) {
    if (item.sounds.length > 200) errors.push(rowError(0, 'Âm tiếng Hàn', `Chặng ${item.id} có quá 200 âm.`))
    else items.push(item)
  }
  return { items, errors }
}

export function exportPronunciationWorkbook(records) {
  const rows = records.flatMap(record => {
    const data = itemData(record)
    const sounds = data.sounds ?? []
    return sounds.map(sound => ({
      ID: record.id ?? '', 'Tên chặng': data.title ?? '', 'Mã chuyên đề': data.collectionCode ?? '',
      'Tên chuyên đề': data.collectionTitle ?? '', 'Thứ tự': data.displayOrder ?? '',
      'Âm tiếng Hàn': sound.hangul ?? '', 'Phiên âm': sound.romanization ?? '',
      'Ghi chú phát âm': sound.guidance ?? '', 'Mô tả': data.description ?? '',
      'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
    }))
  })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: pronunciationExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 34 }, { wch: 26 }, { wch: 28 }, { wch: 28 }, { wch: 10 }, { wch: 20 }, { wch: 20 }, { wch: 50 }, { wch: 50 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Lộ trình phát âm'],
    ['Mỗi dòng là một âm. Các dòng có cùng ID sẽ được gom vào cùng một chặng.'],
    ['ID dùng mẫu pronunciation-{collection-slug}-{sequence-3-digit}, ví dụ pronunciation-basic-001.'],
    ['Âm tiếng Hàn được nhập trực tiếp, không phụ thuộc Bảng âm Hangul. Không nhập trùng ID chặng.'],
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
