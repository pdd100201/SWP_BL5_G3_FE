import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { parseReadingWorkbook } from './readingExcel.js'

function workbook(rows) { const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Reading'); return XLSX.write(book, { type: 'array', bookType: 'xlsx' }) }

test('reading Excel parser converts JSON questions and grammar', () => {
  const result = parseReadingWorkbook(workbook([{ ID: 'reading-basic-001', 'Tiêu đề': 'Một ngày', 'Mã bộ học': 'reading-topik-1', 'Tên bộ học': 'Đọc hiểu TOPIK 1', 'Cấp độ': 1, 'Bài đọc tiếng Hàn': '안녕하세요.', 'Câu hỏi JSON': JSON.stringify([{ prompt: 'Ý nghĩa?', options: ['Xin chào', 'Tạm biệt'], correct: 0, explanation: '' }]), 'Ngữ pháp JSON': JSON.stringify([{ code: 'grammar-eun-neun', note: '' }]) }]))
  assert.equal(result.errors.length, 0); assert.equal(result.items[0].questions[0].correct, 0); assert.equal(result.items[0].grammarCodes[0], 'grammar-eun-neun')
})

test('reading Excel parser rejects invalid level and repeated title', () => {
  const row = { ID: 'reading-1', 'Tiêu đề': 'Lặp', 'Mã bộ học': 'reading-1', 'Tên bộ học': 'Bộ 1', 'Cấp độ': 1, 'Bài đọc tiếng Hàn': '가', 'Câu hỏi JSON': JSON.stringify([{ prompt: 'Q', options: ['A', 'B'], correct: 0 }]) }
  const result = parseReadingWorkbook(workbook([row, { ...row, ID: 'reading-2', 'Cấp độ': 7 }]))
  assert.equal(result.items.length, 1); assert.ok(result.errors.some(error => error.column === 'Cấp độ')); assert.ok(result.errors.some(error => error.message.includes('bị lặp')))
})
