import * as XLSX from 'xlsx'

export const classroomExcelColumns = ['Mã', 'Loại câu hỏi', 'Câu hỏi / nội dung nghe', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng', 'Giải thích']

export function exportClassroomWorkbook(questions) {
  const rows = questions.map((item, index) => ({
    'Mã': index + 1, 'Loại câu hỏi': item.kind ?? 'meaning', 'Câu hỏi / nội dung nghe': item.prompt ?? '',
    'Đáp án A': item.choices?.[0]?.text ?? '', 'Đáp án B': item.choices?.[1]?.text ?? '',
    'Đáp án C': item.choices?.[2]?.text ?? '', 'Đáp án D': item.choices?.[3]?.text ?? '',
    'Đáp án đúng': String(item.correct ?? 'a').toUpperCase(), 'Giải thích': item.explanation ?? '',
  }))
  const sheet = XLSX.utils.json_to_sheet(rows, { header: classroomExcelColumns })
  const readme = XLSX.utils.aoa_to_sheet([['Hướng dẫn nhập câu hỏi thi đấu'], ['Mỗi dòng là một câu hỏi. Loại hợp lệ: meaning, listen, sentence.'], ['Đáp án đúng phải là A, B, C hoặc D.']])
  const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, sheet, 'Cau hoi thi dau'); XLSX.utils.book_append_sheet(workbook, readme, 'README')
  return workbook
}

export function downloadClassroomExport(questions) { XLSX.writeFile(exportClassroomWorkbook(questions), 'ngan-hang-cau-hoi-thi-dau.xlsx') }

export function parseClassroomWorkbook(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' }); const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' }); const items = []; const errors = []
  rows.forEach((row, index) => {
    const line = index + 2; const kind = String(row['Loại câu hỏi'] || 'meaning').trim().toLowerCase(); const prompt = String(row['Câu hỏi / nội dung nghe'] || '').trim()
    const choices = ['A', 'B', 'C', 'D'].map(letter => ({ id: letter.toLowerCase(), text: String(row['Đáp án ' + letter] || '').trim() }))
    const correct = String(row['Đáp án đúng'] || '').trim().toLowerCase()
    if (!prompt) errors.push({ row: line, message: 'Thiếu câu hỏi hoặc nội dung nghe.' })
    if (!['meaning', 'listen', 'sentence'].includes(kind)) errors.push({ row: line, message: 'Loại câu hỏi không hợp lệ.' })
    if (choices.some(choice => !choice.text)) errors.push({ row: line, message: 'Phải nhập đủ 4 đáp án.' })
    if (!['a', 'b', 'c', 'd'].includes(correct)) errors.push({ row: line, message: 'Đáp án đúng phải là A, B, C hoặc D.' })
    items.push({ kind, prompt, choices, correct, explanation: String(row['Giải thích'] || '').trim() })
  })
  return { items: items.filter((_, index) => !errors.some(error => error.row === index + 2)), errors }
}
