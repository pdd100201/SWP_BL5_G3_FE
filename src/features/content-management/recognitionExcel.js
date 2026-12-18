import * as XLSX from 'xlsx'

const aliases = {
  title: ['title', 'tiêu đề', 'câu hỏi'],
  mode: ['mode', 'kiểu'],
  prompt: ['prompt', 'nội dung', 'chữ'],
  explanation: ['explanation', 'giải thích'],
  correct: ['correct', 'đáp án đúng'],
}

function readValue(row, names) {
  const key = Object.keys(row).find(value => names.includes(value.trim().toLocaleLowerCase('vi')))
  return key ? String(row[key] ?? '').trim() : ''
}

export function parseRecognitionWorkbook(arrayBuffer, existingRecords = []) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) return { items: [], errors: [{ row: 0, message: 'File không có sheet dữ liệu.' }] }
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' })
  if (!rows.length) return { items: [], errors: [{ row: 2, message: 'Sheet không có dòng dữ liệu.' }] }

  const items = []
  const errors = []
  const seenPrompts = new Set()
  const existingPrompts = new Set(existingRecords.map(record => {
    const item = record.draft ?? record.published ?? {}
    return `${item.mode ?? 'MEANING'}:${item.prompt ?? ''}`
  }).filter(value => !value.endsWith(':')))
  rows.forEach((row, index) => {
    if (!Object.values(row).some(value => String(value ?? '').trim())) return
    const rowNumber = index + 2
    const title = readValue(row, aliases.title)
    const mode = readValue(row, aliases.mode) || 'MEANING'
    const prompt = readValue(row, aliases.prompt)
    const explanation = readValue(row, aliases.explanation)
    const options = [1, 2, 3, 4, 5, 6].map(option => readValue(row, [`option${option}`, `đáp án ${option}`, `đáp án${option}`, `answer${option}`])).filter(Boolean)
    const correctValue = readValue(row, aliases.correct)
    if (!title && !prompt && !explanation && !options.length && !correctValue) return
    const correctNumber = Number(correctValue)
    const rowErrors = []
    const add = message => rowErrors.push({ row: rowNumber, message })

    if (!title || title.length > 140) add('Tiêu đề bắt buộc và tối đa 140 ký tự.')
    if (!['MEANING', 'LISTENING'].includes(mode)) add('Kiểu phải là MEANING hoặc LISTENING.')
    if (!prompt || prompt.length > 120) add('Nội dung nhận diện bắt buộc và tối đa 120 ký tự.')
    if (!explanation || explanation.length > 400) add('Giải thích bắt buộc và tối đa 400 ký tự.')
    if (options.length < 2 || options.length > 6 || new Set(options).size !== options.length) add('Cần 2–6 lựa chọn không trùng nhau.')
    if (!Number.isInteger(correctNumber) || correctNumber < 1 || correctNumber > options.length) add(`Đáp án đúng phải là số từ 1 đến ${options.length}.`)
    const promptKey = `${mode}:${prompt}`
    if (prompt && existingPrompts.has(promptKey)) add(`Nội dung ${prompt} đã tồn tại trong ngân hàng.`)
    else if (prompt && seenPrompts.has(promptKey)) add(`Nội dung ${prompt} bị lặp trong file.`)
    if (prompt) seenPrompts.add(promptKey)
    errors.push(...rowErrors)
    if (!rowErrors.length) items.push({ title, mode, prompt, explanation, options, correct: correctNumber - 1 })
  })
  return { items, errors }
}
