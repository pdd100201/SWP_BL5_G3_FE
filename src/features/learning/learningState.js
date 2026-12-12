export function finishTopik(attempt, questions) {
  if (attempt.result) return attempt
  const scores = {}
  questions.forEach(({ section, correct }, index) => {
    scores[section] ??= { correct: 0, total: 0 }
    scores[section].total++
    if (attempt.answers[index] === correct) scores[section].correct++
  })
  return { ...attempt, result: scores }
}

export function initialDraft(title) {
  return { title, description: '', status: 'draft', reason: '' }
}

export function changeDraft(entry, role, action, values = {}) {
  const editable = entry.status === 'draft' || entry.status === 'changes'
  if (role === 'manager' && editable && action === 'save' && values.title?.trim()) {
    return { ...entry, title: values.title.trim(), description: values.description.trim() }
  }
  if (role === 'manager' && editable && action === 'submit' && values.title?.trim() && values.description?.trim()) {
    return { title: values.title.trim(), description: values.description.trim(), status: 'pending', reason: '' }
  }
  if (role === 'manager' && entry.status === 'pending' && action === 'approve') {
    return { ...entry, status: 'published' }
  }
  if (role === 'manager' && entry.status === 'pending' && action === 'return' && values.reason?.trim()) {
    return { ...entry, status: 'changes', reason: values.reason.trim() }
  }
  return entry
}
