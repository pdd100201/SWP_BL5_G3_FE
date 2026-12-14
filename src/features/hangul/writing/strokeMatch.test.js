import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesOutline, matchesStroke } from './strokeMatch.js'

const downstroke = Array.from({ length: 25 }, (_, i) => [130, 55 + 190 * i / 24])

test('guided writing accepts the active stroke with reasonable offset and uneven pointer samples', () => {
  assert.equal(matchesStroke([[137, 56], [128, 59], [132, 190], [129, 240]], downstroke, 300), true)
  assert.equal(matchesStroke([[130, 55], [130, 245]], downstroke, 300), true)
})

test('the next stroke rejects a reversed trace, a different stroke, a dot and a large detour', () => {
  for (const points of [
    [[130, 245], [130, 55]],
    [[130, 150], [205, 150]],
    [[130, 55], [130, 55]],
    [[130, 55], [275, 150], [130, 245]],
  ]) assert.equal(matchesStroke(points, downstroke, 300), false)
})

test('an outline without direction requires a trace covering most of the stroke within its shape', () => {
  const bounds = { width: 18, height: 180 }
  const contains = ([x, y]) => x >= 121 && x <= 139 && y >= 55 && y <= 235
  assert.equal(matchesOutline([[130, 60], [130, 230]], bounds, contains), true)
  assert.equal(matchesOutline([[130, 60], [130, 72]], bounds, contains), false)
  assert.equal(matchesOutline([[160, 60], [160, 230]], bounds, contains), false)
})
