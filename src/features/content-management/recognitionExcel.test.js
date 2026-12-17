import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { parseRecognitionWorkbook } from './recognitionExcel.js'

test('recognition Excel parser previews valid rows and rejects duplicate prompts', () => {
  const sheet = XLSX.utils.json_to_sheet([
    { title: 'Nhận diện ㅐ', mode: 'MEANING', prompt: 'ㅐ', explanation: 'Âm e.', option1: 'e', option2: 'a', option3: 'o', correct: 1 },
    { title: 'Nhận diện lặp', mode: 'MEANING', prompt: 'ㅐ', explanation: 'Âm e.', option1: 'e', option2: 'a', option3: 'o', correct: 1 },
  ])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Recognition')
  const result = parseRecognitionWorkbook(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }))
  assert.equal(result.items.length, 1)
  assert.equal(result.items[0].correct, 0)
  assert.ok(result.errors.some(error => error.row === 3 && error.message.includes('bị lặp')))
})

test('recognition Excel parser rejects a prompt already in the bank for the same mode', () => {
  const sheet = XLSX.utils.json_to_sheet([{ title: 'Nhận diện ㅐ', mode: 'MEANING', prompt: 'ㅐ', explanation: 'Âm e.', option1: 'e', option2: 'a', option3: 'o', correct: 1 }])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Recognition')
  const result = parseRecognitionWorkbook(XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }), [{ published: { mode: 'MEANING', prompt: 'ㅐ' } }])
  assert.equal(result.items.length, 0)
  assert.ok(result.errors.some(error => error.message.includes('đã tồn tại')))
})
