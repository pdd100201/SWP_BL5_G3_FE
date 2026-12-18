import test from 'node:test'
import assert from 'node:assert/strict'
import { initialData } from './catalogFields.js'

test('Blog drafts retain the cover image separately from decorations', () => {
  const draft = initialData('blog', { coverImage: 'https://example.com/cover.png', cover: ['한글'] })
  assert.equal(draft.coverImage, 'https://example.com/cover.png')
  assert.deepEqual(draft.cover, ['한글'])
  assert.equal(initialData('blog').coverImage, '')
})
