import assert from 'node:assert/strict'
import test from 'node:test'
import { findEpisodes } from './podcasts.js'

test('finds episodes by channel, platform and Vietnamese title without accents', () => {
  assert.equal(findEpisodes('  GIAO VIEN  ', 'default')[0]?.channel, 'Korean with Miss Vicky')
  assert.equal(findEpisodes('apple podcasts', 'default')[0]?.channel, 'SpongeMind')
  assert.equal(findEpisodes('koreanclass101', 'default').length, 1)
  assert.deepEqual(findEpisodes('không có tập nào như vậy', 'default'), [])
})

test('sorting by channel leaves the default order intact', () => {
  const original = findEpisodes('', 'default').map(item => item.channel)
  assert.deepEqual(findEpisodes('', 'channel').map(item => item.channel), [
    'GO! Billy Korean', 'Korean with Miss Vicky', 'KoreanClass101', 'SpongeMind', 'Talk To Me In Korean',
  ])
  assert.deepEqual(findEpisodes('', 'default').map(item => item.channel), original)
})
