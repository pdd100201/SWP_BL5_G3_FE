import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { hangulExcelColumns, parseHangulWorkbook } from './hangulExcel.js'

test('Hangul Excel schema keeps the required import columns', () => {
  assert.deepEqual(hangulExcelColumns.slice(1, 6).map(column => column.label), ['Chữ cái', 'Âm', 'Từ vựng', 'Nghĩa', 'Ghi chú'])
})

test('Hangul Excel parser accepts valid rows and reports row-level errors', () => {
  const sheet = XLSX.utils.json_to_sheet([
    { 'Chữ cái': 'ㅏ', 'Âm': '아', 'Từ vựng': '아기', 'Nghĩa': 'Em bé', 'Ghi chú': 'Nguyên âm cơ bản.' },
    { 'Chữ cái': 'abc', 'Âm': 'a', 'Từ vựng': '', 'Nghĩa': '', 'Ghi chú': '' },
  ])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Hangul')
  const result = parseHangulWorkbook(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }))
  assert.equal(result.items.length, 1)
  assert.equal(result.items[0].text, 'ㅏ')
  assert.ok(result.errors.some(error => error.row === 3 && error.column === 'Chữ cái'))
})

test('Hangul Excel parser rejects a character already in the bank', () => {
  const sheet = XLSX.utils.json_to_sheet([{ 'Chữ cái': 'ㅏ', 'Âm': '아', 'Từ vựng': '아기', 'Nghĩa': 'Em bé', 'Ghi chú': 'Mẫu.' }])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Hangul')
  const result = parseHangulWorkbook(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }), [{ published: { text: 'ㅏ' } }])
  assert.equal(result.items.length, 0)
  assert.ok(result.errors.some(error => error.message.includes('đã tồn tại')))
})
