import assert from 'node:assert/strict'
import test from 'node:test'
import { findTutors, tutors } from './tutors.js'

test('matches the name or credential regardless of accents and case', () => {
  assert.deepEqual(findTutors({ query: '  BAO NGOC  ' }).map(tutor => tutor.id), ['bao-ngoc'])
  assert.equal(findTutors({ query: 'topik 6' }).length, 2)
  assert.equal(findTutors().length, tutors.length)
})

test('intersects region, subject and keyword filters', () => {
  const filters = { query: 'tieng han', location: 'Online', subject: 'Giao tiếp' }
  assert.deepEqual(findTutors(filters).map(tutor => tutor.id), ['thao-linh'])
  assert.deepEqual(findTutors({ ...filters, location: 'Hà Nội' }), [])
})
