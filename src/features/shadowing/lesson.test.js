import assert from 'node:assert/strict'
import test from 'node:test'
import { activeCueAt, formatTime, lesson } from './lesson.js'

test('chapter navigation changes the active phrase at the source timestamp', () => {
  assert.equal(activeCueAt(0), -1)
  assert.equal(activeCueAt(88), 0)
  assert.equal(activeCueAt(115.9), 0)
  assert.equal(activeCueAt(116), 1)
  assert.equal(activeCueAt(301.9), lesson.cues.length - 1)
  assert.equal(activeCueAt(302), -1)
  assert.equal(formatTime(513.5), '8:33')
})
