import test from 'node:test'
import assert from 'node:assert/strict'
import { getJson } from './apiClient.js'

test('accepts an empty successful registration response', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 202 }))
  assert.equal(await getJson('/api/v1/auth/register'), undefined)
})

test('reads JSON from successful responses', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ authenticated: true }))
  assert.deepEqual(await getJson('/api/v1/auth/session'), { authenticated: true })
})

test('preserves HTTP error status', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Account unavailable' }, { status: 409 }))
  await assert.rejects(getJson('/api/v1/auth/register'), error => error.status === 409)
})
