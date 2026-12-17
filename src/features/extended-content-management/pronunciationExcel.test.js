import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { parsePronunciationWorkbook } from './pronunciationExcel.js'

function workbook(rows) {
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Pronunciation')
  return XLSX.write(book, { type: 'array', bookType: 'xlsx' })
}

test('pronunciation Excel parser converts sound codes and accepts valid rows', () => {
  const result = parsePronunciationWorkbook(workbook([{ ID: 'pronunciation-basic-001', 'Tên chặng': 'Nguyên âm cơ bản', 'Mã chuyên đề': 'pronunciation-basic', 'Tên chuyên đề': 'Nguyên âm cơ bản', 'Thứ tự': 1, 'Mã âm': 'sound-a; sound-eo', 'Mô tả': 'Cơ bản' }]), [], [{ id: 'sound-a' }, { id: 'sound-eo' }])
  assert.equal(result.errors.length, 0)
  assert.deepEqual(result.items[0].soundCodes, ['sound-a', 'sound-eo'])
})

test('pronunciation Excel parser rejects duplicate IDs and unknown sounds', () => {
  const result = parsePronunciationWorkbook(workbook([
    { ID: 'pronunciation-basic-001', 'Tên chặng': 'A', 'Mã chuyên đề': 'pronunciation-basic', 'Tên chuyên đề': 'Basic', 'Thứ tự': 1, 'Mã âm': 'sound-a;sound-missing' },
    { ID: 'pronunciation-basic-001', 'Tên chặng': 'B', 'Mã chuyên đề': 'pronunciation-basic', 'Tên chuyên đề': 'Basic', 'Thứ tự': 2, 'Mã âm': 'sound-eo' },
  ]), [], [{ id: 'sound-a' }, { id: 'sound-eo' }])
  assert.equal(result.items.length, 0)
  assert.ok(result.errors.some(error => error.message.includes('chưa tồn tại')))
  assert.ok(result.errors.some(error => error.message.includes('bị lặp')))
})
