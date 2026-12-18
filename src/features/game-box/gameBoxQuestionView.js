function splitList(value, separator = /[,\n]+/) {
  if (Array.isArray(value)) return value.map(item => String(item ?? '').trim()).filter(Boolean)
  return String(value ?? '').split(separator).map(item => item.trim()).filter(Boolean)
}

export function normalizeSyllables(value) {
  if (Array.isArray(value)) {
    return value.map(item => ({
      char: String(item?.char ?? '').trim(),
      jamos: splitList(item?.jamos, /[,\s]+/),
    })).filter(item => item.char || item.jamos.length)
  }

  return String(value ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const [char, rawJamos = ''] = line.split('=')
    return { char: char.trim(), jamos: splitList(rawJamos, /[,\s]+/) }
  }).filter(item => item.char || item.jamos.length)
}

export function questionFormValues(gameId, question = {}) {
  if (gameId === 'word_match') return { korean: question.korean ?? '', meaning: question.meaning ?? '' }
  if (gameId === 'hangul_block') return {
    meaning: question.meaning ?? '',
    syllables: normalizeSyllables(question.syllables).map(item => `${item.char}=${item.jamos.join(',')}`).join('\n'),
  }
  if (gameId === 'audio_snap') return {
    word: question.word ?? '',
    meaning: question.meaning ?? '',
    firstOptions: splitList(question.firstOptions).join(', '),
    secondOptions: splitList(question.secondOptions).join(', '),
    answer: splitList(question.answer).join(', '),
  }
  return {
    prompt: question.prompt ?? '',
    correct: splitList(question.correct, /[\s,\n]+/).join(' '),
    note: question.note ?? '',
  }
}

export function questionTokens(gameId, question = {}) {
  if (gameId === 'sentence_domino') return splitList(question.correct, /[\s,\n]+/)
  if (gameId === 'hangul_block') return normalizeSyllables(question.syllables).map(item => item.char).filter(Boolean)
  if (gameId === 'audio_snap') return splitList(question.answer)
  return [question.korean].filter(Boolean)
}

export function questionPreview(gameId, question = {}) {
  if (gameId === 'word_match') return `${question.korean ?? ''} — ${question.meaning ?? ''}`
  if (gameId === 'hangul_block') return `${questionTokens(gameId, question).join('')} · ${question.meaning ?? ''}`
  if (gameId === 'audio_snap') return `${question.word ?? ''} — ${question.meaning ?? ''}`
  return question.prompt ?? ''
}
