import { test } from 'node:test'
import assert from 'node:assert/strict'
import { finishTopik } from './topikState.js'
import { topikQuestions } from './topikQuestions.js'

test('TOPIK counts blank answers and finalizes a given attempt once', () => {
  const attempt = { answers: { 0: 1 } }
  const done = finishTopik(attempt, topikQuestions)
  assert.deepEqual(done.result, { Nghe: { correct: 1, total: 1 }, 'Đọc': { correct: 0, total: 1 } })
  assert.equal(finishTopik(done, topikQuestions), done)
})
