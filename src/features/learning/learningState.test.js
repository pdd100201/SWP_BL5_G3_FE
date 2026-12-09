import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changeDraft, finishTopik, initialDraft } from './learningState.js'
import { topikQuestions } from './modules.js'

test('only an Expert submits and only a Manager reviews submitted content', () => {
  const draft = initialDraft('Tên bài')
  const form = { title: 'Bài Hangul', description: 'Luyện viết ㅏ' }
  assert.equal(changeDraft(draft, 'manager', 'approve'), draft)
  assert.equal(changeDraft(draft, 'expert', 'save', { ...form, title: ' ' }), draft)
  assert.equal(changeDraft(draft, 'expert', 'submit', { ...form, description: ' ' }), draft)
  const pending = changeDraft(draft, 'expert', 'submit', form)
  assert.equal(pending.status, 'pending')
  assert.equal(changeDraft(pending, 'expert', 'save', form), pending)
  assert.equal(changeDraft(pending, 'expert', 'approve'), pending)
  assert.equal(changeDraft(pending, 'manager', 'return', { reason: ' ' }), pending)
  const returned = changeDraft(pending, 'manager', 'return', { reason: 'Bổ sung ví dụ' })
  assert.equal(returned.reason, 'Bổ sung ví dụ')
  const revised = changeDraft(returned, 'expert', 'submit', { ...form, description: 'Nội dung đã sửa' })
  const published = changeDraft(revised, 'manager', 'approve')
  assert.equal(published.status, 'published')
  assert.equal(published.description, 'Nội dung đã sửa')
})

test('TOPIK counts blank answers and finalizes a given attempt once', () => {
  const attempt = { answers: { 0: 1 } }
  const done = finishTopik(attempt, topikQuestions)
  assert.deepEqual(done.result, { Nghe: { correct: 1, total: 1 }, 'Đọc': { correct: 0, total: 1 } })
  assert.equal(finishTopik(done, topikQuestions), done)
})
