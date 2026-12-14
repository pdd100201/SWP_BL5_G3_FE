import assert from 'node:assert/strict'
import test from 'node:test'
import { inkSegments } from './strokeInk.js'

test('ink curves stay connected and retain both endpoints of the raw trace', () => {
  const points = [[0, 0], [.2, .1], [10, 6], [27, 20], [44, 20]]
  const before = structuredClone(points)
  const segments = inkSegments(points, 8, true)
  assert.equal(segments.length, 3)
  assert.deepEqual(segments[0].from, [0, 0])
  assert.deepEqual(segments[0].to, [5, 3])
  assert.deepEqual(segments[1].from, segments[0].to)
  assert.deepEqual(segments.at(-1).to, [44, 20])
  assert.deepEqual(points, before)
})

test('finished ink tapers at both ends and thicker pen pressure affects the body', () => {
  const trace = pressure => [0, 6, 20, 35, 49, 55].map(x => [x, 0, pressure])
  const light = inkSegments(trace(.2), 8, true)
  const heavy = inkSegments(trace(.9), 8, true)
  assert.ok(light[0].diameter < light[2].diameter)
  assert.ok(light.at(-1).diameter < light[2].diameter)
  assert.ok(heavy[2].diameter > light[2].diameter)
  assert.ok(inkSegments(trace(.2), 8, false).at(-1).diameter > light.at(-1).diameter)
  assert.deepEqual(inkSegments([[3, 5]], 8, true), [])
})
