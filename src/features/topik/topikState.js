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
