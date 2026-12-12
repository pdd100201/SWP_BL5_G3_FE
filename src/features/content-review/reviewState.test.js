import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changeDraft, initialDraft } from './reviewState.js'

test('Manager submits and reviews only valid draft transitions', () => {
  const draft = initialDraft('Tên bài')
  const form = { title: 'Bài Hangul', description: 'Luyện viết ㅏ' }
  assert.equal(changeDraft(draft, 'manager', 'approve'), draft)
  assert.equal(changeDraft(draft, 'manager', 'save', { ...form, title: ' ' }), draft)
  assert.equal(changeDraft(draft, 'manager', 'submit', { ...form, description: ' ' }), draft)
  assert.equal(changeDraft(draft, 'learner', 'submit', form), draft)
  const pending = changeDraft(draft, 'manager', 'submit', form)
  assert.equal(pending.status, 'pending')
  assert.equal(changeDraft(pending, 'manager', 'save', form), pending)
  assert.equal(changeDraft(pending, 'learner', 'approve'), pending)
  assert.equal(changeDraft(pending, 'manager', 'return', { reason: ' ' }), pending)
  const returned = changeDraft(pending, 'manager', 'return', { reason: 'Bổ sung ví dụ' })
  assert.equal(returned.reason, 'Bổ sung ví dụ')
  const revised = changeDraft(returned, 'manager', 'submit', { ...form, description: 'Nội dung đã sửa' })
  const published = changeDraft(revised, 'manager', 'approve')
  assert.equal(published.status, 'published')
  assert.equal(published.description, 'Nội dung đã sửa')
})
