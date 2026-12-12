import assert from 'node:assert/strict'
import test from 'node:test'
import { defaultSettings, normalizeSettings, practiceToday, recordLetter } from './settings.js'

test('loads defaults for invalid values and keeps valid saved preferences', () => {
  assert.deepEqual(normalizeSettings(null), defaultSettings)
  const settings = normalizeSettings({ name: '  Minh  ', theme: 'mint', goal: 99, fontSize: 'large', sound: true, vibration: 'true' })
  assert.equal(settings.name, 'Minh')
  assert.equal(settings.theme, 'mint')
  assert.equal(settings.goal, 3)
  assert.equal(settings.fontSize, 'large')
  assert.equal(settings.sound, true)
  assert.equal(settings.vibration, false)
})

test('daily practice counts the same letter once and resets on the local date', () => {
  const day = new Date(2026, 11, 9, 23, 59)
  const next = new Date(2026, 11, 10)
  const first = recordLetter(defaultSettings.practice, 'ㅏ', day)
  assert.equal(recordLetter(first, 'ㅏ', day), first)
  assert.deepEqual(recordLetter(first, 'ㅓ', day).letters, ['ㅏ', 'ㅓ'])
  assert.deepEqual(practiceToday(first, next).letters, [])
  assert.deepEqual(recordLetter(first, 'ㅏ', next).letters, ['ㅏ'])
})
