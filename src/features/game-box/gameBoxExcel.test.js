import test from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { parseGameBoxWorkbook } from './gameBoxExcel.js'

function workbook(rows) {
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'GameBox'); return XLSX.write(book, { type: 'array', bookType: 'xlsx' })
}

test('Game Box Excel parser accepts valid sentence questions and rejects duplicates', () => {
  const result = parseGameBoxWorkbook(workbook([
    { ID: 'sentence-101', 'Đề bài': 'Tôi học tiếng Hàn.', 'Thẻ từ đúng thứ tự': '저는 한국어를 공부해요', 'Giải thích': 'S-O-V' },
    { ID: 'sentence-101', 'Đề bài': 'Lặp ID', 'Thẻ từ đúng thứ tự': '저는 학교에 가요', 'Giải thích': 'S-O-V' },
  ]), 'sentence_domino')
  assert.equal(result.items.length, 1)
  assert.equal(result.errors.length, 1)
})

test('Game Box Excel parser validates Hangul block format', () => {
  const result = parseGameBoxWorkbook(workbook([{ ID: 'block-101', 'Nghĩa tiếng Việt': 'Mẹ', 'Khối âm tiết': '어=ㅇ,ㅓ' }]), 'hangul_block')
  assert.equal(result.errors.length, 0)
  assert.deepEqual(result.items[0].syllables[0].jamos, ['ㅇ', 'ㅓ'])
})

test('Game Box Excel parser rejects content already in the selected game bank', () => {
  const result = parseGameBoxWorkbook(workbook([{ ID: 'new-101', 'Từ tiếng Hàn': '학교', 'Nghĩa tiếng Việt': 'Trường học' }]), 'word_match', [
    { id: 'word-001', korean: '학교', meaning: 'Trường học' },
  ])
  assert.equal(result.items.length, 0)
  assert.match(result.errors[0].message, /đã tồn tại/)
})
