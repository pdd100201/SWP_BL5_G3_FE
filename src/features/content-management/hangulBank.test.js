import assert from 'node:assert/strict'
import test from 'node:test'
import { filterHangulBank, hangulQuality, hangulStatus, hangulStrokeMismatch, hangulType, sortHangulBank } from './hangulBank.js'

test('Hangul bank classifies basic and compound vowels and consonants', () => {
  assert.equal(hangulType('ㅠ'), 'Nguyên âm cơ bản')
  assert.equal(hangulType('ㅐ'), 'Nguyên âm ghép')
  assert.equal(hangulType('ㄱ'), 'Phụ âm đơn')
})

test('Hangul bank searches active draft content and filters type and publication state', () => {
  const records = [
    { id: 'a', published: { text: 'ㅏ', word: '아이', meaning: 'Em bé' } },
    { id: 'b', published: { text: 'ㅓ', word: '어머니', meaning: 'Mẹ' }, draft: { text: 'ㅓ', word: '여우', meaning: 'Con cáo' } },
    { id: 'c', draft: { text: 'ㄱ', word: '가방', meaning: 'Túi' } },
  ]
  assert.equal(hangulStatus(records[1]), 'revision')
  assert.deepEqual(filterHangulBank(records, { search: 'con cáo', status: 'revision' }).map(item => item.id), ['b'])
  assert.deepEqual(filterHangulBank(records, { type: 'Phụ âm đơn' }).map(item => item.id), ['c'])
  assert.deepEqual(filterHangulBank(records, { search: 'Mẹ' }), [])
})

test('Hangul bank sorts by stroke count without mutating source records', () => {
  const records = [
    { id: 'a', published: { text: 'ㅏ', paths: [{}, {}, {}] } },
    { id: 'b', published: { text: 'ㄱ', paths: [{}] } },
  ]
  assert.deepEqual(sortHangulBank(records, { sortBy: 'strokes' }).map(record => record.id), ['b', 'a'])
  assert.deepEqual(records.map(record => record.id), ['a', 'b'])
})

test('Hangul bank keeps the canonical practice-letter order after import', () => {
  const records = [
    { id: 'new-consonant', draft: { text: 'ㄱ' } },
    { id: 'new-vowel', draft: { text: 'ㅏ' } },
    { id: 'new-compound-vowel', draft: { text: 'ㅐ' } },
    { id: 'unknown', draft: { text: '가' } },
  ]
  assert.deepEqual(sortHangulBank(records).map(record => record.id), ['new-vowel', 'new-compound-vowel', 'new-consonant', 'unknown'])
})

test('flags a published letter whose stroke count does not match the canonical sample', () => {
  assert.deepEqual(hangulStrokeMismatch({ text: 'ㅂ', paths: ['M1 1', 'M2 2', 'M3 3'] }), { actual: 3, expected: 4 })
  assert.equal(hangulStrokeMismatch({ text: 'ㅂ', paths: ['M1 1', 'M2 2', 'M3 3', 'M4 4'] }), null)
})

test('Hangul bank filters missing audio and stroke guidance', () => {
  const records = [
    { id: 'audio', published: { text: 'ㅏ', sound: '아', paths: ['M1 1'] } },
    { id: 'strokes', published: { text: 'ㄱ', sound: '가', audio_normal_url: '/a.mp3' } },
    { id: 'complete', published: { text: 'ㄴ', sound: '나', paths: ['M1 1'], audio_normal_url: '/n.mp3' } },
  ]
  assert.equal(hangulQuality(records[2].published).complete, true)
  assert.deepEqual(filterHangulBank(records, { quality: 'missing-audio' }).map(record => record.id), ['audio'])
  assert.deepEqual(filterHangulBank(records, { quality: 'missing-strokes' }).map(record => record.id), ['strokes'])
})
