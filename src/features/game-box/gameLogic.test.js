import test from 'node:test'
import assert from 'node:assert/strict'
import { composeSyllable } from './gameLogic.js'

test('assembles Hangul with and without batchim', () => {
  assert.equal(composeSyllable('ㅎ', 'ㅏ', 'ㄴ'), '한')
  assert.equal(composeSyllable('ㄱ', 'ㅏ'), '가')
  assert.equal(composeSyllable('ㅇ', 'ㅝ', 'ㄹ'), '월')
  assert.equal(composeSyllable('x', 'ㅏ'), '')
})
