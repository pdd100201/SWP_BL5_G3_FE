export function nextRecognitionId(records, mode = 'MEANING') {
  const prefix = `recognition-${mode.toLowerCase()}-`
  const used = new Set(records.map(record => record.id))
  let number = 1
  let id = `${prefix}${String(number).padStart(3, '0')}`
  while (used.has(id)) {
    number += 1
    id = `${prefix}${String(number).padStart(3, '0')}`
  }
  return id
}
