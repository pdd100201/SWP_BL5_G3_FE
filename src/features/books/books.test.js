import assert from 'node:assert/strict'
import test from 'node:test'
import { findBooks } from './books.js'

test('filters books by accented or unaccented title, publisher and seller', () => {
  assert.deepEqual(findBooks('  SO CAP 1  '), findBooks('sơ cấp 1'))
  assert.equal(findBooks('sơ cấp 1').length, 1)
  assert.equal(findBooks('mcbooks').length, 2)
  assert.equal(findBooks('ttmik books').length, 4)
  assert.deepEqual(findBooks('không có đầu sách này'), [])
  assert.equal(findBooks('').length, 6)
})
