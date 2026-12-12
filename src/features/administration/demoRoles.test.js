import assert from 'node:assert/strict'
import test from 'node:test'
import { activeDemoRole, canOpenManagement, demoRoles } from './demoRoles.js'

test('current roles have management homes and saved roles cannot enable production demo access', () => {
  assert.deepEqual(Object.keys(demoRoles), ['learner', 'manager', 'admin'])
  assert.equal(demoRoles.manager.home, '/manage/catalog')
  assert.equal(demoRoles.admin.home, '/admin/catalog')
  assert.equal(activeDemoRole('admin', false), 'learner')
  assert.equal(activeDemoRole('unknown', true), 'learner')
})

test('Manager can use the demo review flow while only Admin manages accounts', () => {
  for (const area of ['workspace', 'review']) {
    assert.equal(canOpenManagement('manager', area, 'hangul', {}, true), true)
    assert.equal(canOpenManagement('learner', area, 'hangul', {}, true), false)
  }
  assert.equal(canOpenManagement('admin', 'accounts', undefined, {}, true), true)
  assert.equal(canOpenManagement('manager', 'accounts', undefined, {}, true), false)
  assert.equal(canOpenManagement('admin', 'accounts', undefined, {}, false), false)
})
