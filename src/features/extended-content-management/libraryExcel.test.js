import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { parseLibraryWorkbook } from './libraryExcel.js'

function workbook(rows) { const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Library'); return XLSX.write(book, { type: 'array', bookType: 'xlsx' }) }

test('library Excel parser accepts a document with an internal path', () => {
  const result = parseLibraryWorkbook(workbook([{ ID: 'library-writing-basic', 'Tên tài liệu': 'Luyện viết', 'Chuyên mục': 'Sơ cấp', 'Đường dẫn nội bộ': '/practice/writing' }]))
  assert.equal(result.errors.length, 0); assert.equal(result.items[0].path, '/practice/writing')
})

test('library Excel parser rejects duplicate titles and missing resources', () => {
  const result = parseLibraryWorkbook(workbook([
    { ID: 'library-a', 'Tên tài liệu': 'Tài liệu A' },
    { ID: 'library-b', 'Tên tài liệu': 'Tài liệu A', 'URL nguồn': 'not-url' },
  ]))
  assert.equal(result.items.length, 0); assert.ok(result.errors.some(error => error.column === 'Đường dẫn/URL')); assert.ok(result.errors.some(error => error.message.includes('bị lặp')))
})
