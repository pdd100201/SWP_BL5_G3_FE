import * as XLSX from 'xlsx'

export const libraryExcelColumns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Tên tài liệu' },
  { key: 'description', label: 'Mô tả' },
  { key: 'category', label: 'Chuyên mục' },
  { key: 'path', label: 'Đường dẫn nội bộ' },
  { key: 'url', label: 'URL nguồn' },
  { key: 'status', label: 'Trạng thái' },
]

const aliases = {
  id: ['id', 'mã hệ thống'], title: ['title', 'tên tài liệu', 'tiêu đề'], description: ['description', 'mô tả', 'mô tả ngắn'],
  category: ['category', 'chuyên mục', 'phân loại'], path: ['path', 'đường dẫn nội bộ', 'đường dẫn trong ứng dụng'], url: ['url', 'url nguồn', 'liên kết nguồn'],
}

// Doi o trong thanh chuoi rong de khong nhap nham chu null vao tai lieu.
function text(value) { return String(value ?? '').trim() }
// Chap nhan nhieu ten tieu de cot cho cung mot truong.
function readValue(row, names) {
  const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi')))
  return key ? text(row[key]) : ''
}
// Neu co ban nhap thi dung noi dung moi nhat cua ban nhap de doi chieu.
function dataOf(record) { return record?.draft ?? record?.published ?? {} }

// Thu vien > Nhap Excel: Uu tien trang tinh Library, neu khong co thi doc trang dau tien.
export function parseLibraryWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames.find(name => name.toLocaleLowerCase('vi') === 'library') ?? workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, column: '', message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [{ row: 2, column: '', message: 'Sheet không có dòng dữ liệu.' }] }
  // Tach ma va ten da ton tai tren he thong khoi cac gia tri lap trong cung tep.
  const existingIds = new Set(existingRecords.map(record => record.id).filter(Boolean))
  const existingTitles = new Set(existingRecords.map(record => dataOf(record).title).filter(Boolean).map(value => value.toLocaleLowerCase('vi')))
  const seenIds = new Set(); const seenTitles = new Set(); const items = []; const errors = []
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => text(value))) return
    // Dong dau la tieu de nen so dong tren Excel bat dau tu 2.
    const rowNumber = index + 2; const id = readValue(row, aliases.id); const title = readValue(row, aliases.title)
    const description = readValue(row, aliases.description); const category = readValue(row, aliases.category); const path = readValue(row, aliases.path); const url = readValue(row, aliases.url)
    const rowErrors = []; const add = (column, message) => rowErrors.push({ row: rowNumber, column, message })
    if (!id || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) add('ID', 'ID bắt buộc, chỉ dùng chữ Latin, số, gạch ngang hoặc gạch dưới, tối đa 80 ký tự.')
    if (!title || title.length > 200) add('Tên tài liệu', 'Tên tài liệu bắt buộc và tối đa 200 ký tự.')
    if (description.length > 20000) add('Mô tả', 'Mô tả tối đa 20.000 ký tự.')
    if (category.length > 80) add('Chuyên mục', 'Chuyên mục tối đa 80 ký tự.')
    if (!path && !url) add('Đường dẫn/URL', 'Cần nhập ít nhất Đường dẫn nội bộ hoặc URL nguồn.')
    if (path && !path.startsWith('/')) add('Đường dẫn nội bộ', 'Đường dẫn nội bộ phải bắt đầu bằng dấu /.')
    if (url && !/^https?:\/\/[^\s]+$/i.test(url)) add('URL nguồn', 'URL nguồn phải bắt đầu bằng http:// hoặc https://.')
    if (seenIds.has(id)) add('ID', `ID ${id} bị lặp trong file.`)
    else if (existingIds.has(id)) add('ID', `ID ${id} đã tồn tại trong hệ thống.`)
    const titleKey = title.toLocaleLowerCase('vi')
    if (seenTitles.has(titleKey)) add('Tên tài liệu', `Tên tài liệu ${title} bị lặp trong file.`)
    else if (existingTitles.has(titleKey)) add('Tên tài liệu', `Tên tài liệu ${title} đã tồn tại trong Thư viện.`)
    if (id) seenIds.add(id); if (title) seenTitles.add(titleKey)
    errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ id, title, description, category, path, url })
  })
  return { items, errors }
}

// Thu vien > Tai Excel: Chuyen cac truong tai lieu ve dung cac cot cua mau nhap.
export function exportLibraryWorkbook(records) {
  const rows = records.map(record => { const data = dataOf(record); return {
    ID: record.id ?? '', 'Tên tài liệu': data.title ?? '', 'Mô tả': data.description ?? '', 'Chuyên mục': data.category ?? '',
    'Đường dẫn nội bộ': data.path ?? '', 'URL nguồn': data.url ?? '', 'Trạng thái': record.draft ? (record.published ? 'Có bản sửa nháp' : 'Bản nháp mới') : 'Đang công bố',
  } })
  const sheet = XLSX.utils.json_to_sheet(rows, { header: libraryExcelColumns.map(column => column.label) })
  sheet['!cols'] = [{ wch: 30 }, { wch: 34 }, { wch: 56 }, { wch: 22 }, { wch: 40 }, { wch: 48 }, { wch: 20 }]
  const readme = XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn nhập Thư viện'],
    ['Mỗi dòng là một tài liệu. ID phải duy nhất trong hệ thống.'],
    ['Phải nhập ít nhất một trong hai trường Đường dẫn nội bộ hoặc URL nguồn.'],
    ['Đường dẫn nội bộ bắt đầu bằng /. URL nguồn bắt đầu bằng http:// hoặc https://. Dữ liệu mới luôn tạo bản nháp.'],
  ])
  readme['!cols'] = [{ wch: 110 }]
  const result = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(result, sheet, 'Library'); XLSX.utils.book_append_sheet(result, readme, 'README')
  return result
}

// Tao tep Excel tu cac ban ghi ma trang quan ly truyen vao.
export function downloadLibraryExport(records) { XLSX.writeFile(exportLibraryWorkbook(records), 'thu-vien.xlsx') }
