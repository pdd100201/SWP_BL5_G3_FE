import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { parseSoundsWorkbook } from './soundsExcel.js'

function workbook(rows) {
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Sounds')
  return XLSX.write(book, { type: 'array', bookType: 'xlsx' })
}

test('sounds Excel parser accepts a valid Hangul sound', () => {
  const result = parseSoundsWorkbook(workbook([{ ID: 'sound-vowel-a', Hangul: 'ㅏ', 'Nhóm âm': 'Nguyên âm cơ bản', 'Phiên âm': 'a', 'Mô tả cách phát âm': 'Âm a.' }]))
  assert.equal(result.errors.length, 0); assert.equal(result.items[0].hangul, 'ㅏ')
})

test('sounds Excel parser rejects duplicate Hangul and invalid URLs', () => {
  const result = parseSoundsWorkbook(workbook([
    { ID: 'sound-a', Hangul: 'ㅏ', 'Nhóm âm': 'Nguyên âm', 'URL âm thanh': 'invalid' },
    { ID: 'sound-a-2', Hangul: 'ㅏ', 'Nhóm âm': 'Nguyên âm' },
  ]))
  assert.equal(result.items.length, 0); assert.ok(result.errors.some(error => error.column === 'URL âm thanh')); assert.ok(result.errors.some(error => error.message.includes('bị lặp')))
})
