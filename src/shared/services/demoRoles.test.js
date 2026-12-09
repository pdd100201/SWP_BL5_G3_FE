import assert from 'node:assert/strict'
import test from 'node:test'
import { activeDemoRole, canOpenManagement, demoRoles } from './demoRoles.js'

test('each demo role has a distinct home and saved roles are ignored in production', () => {
  assert.deepEqual(['learner', 'expert', 'manager', 'admin'].map(role => demoRoles[activeDemoRole(role, true)].home),
    ['/study', '/workspace', '/review', '/accounts'])
  assert.equal(activeDemoRole('admin', false), 'learner')
  assert.equal(activeDemoRole('unknown', true), 'learner')
})

test('module grants are role-specific and revoking one blocks its detail route', () => {
  const grants = { expert: ['hangul', 'reading'], manager: ['reading'] }
  assert.equal(canOpenManagement('expert', 'workspace', 'hangul', grants, true), true)
  assert.equal(canOpenManagement('expert', 'review', 'reading', grants, true), false)
  assert.equal(canOpenManagement('manager', 'review', 'reading', grants, true), true)
  assert.equal(canOpenManagement('manager', 'review', 'hangul', grants, true), false)
  assert.equal(canOpenManagement('admin', 'accounts', undefined, grants, true), true)
  assert.equal(canOpenManagement('admin', 'workspace', 'hangul', grants, true), false)
  assert.equal(canOpenManagement('admin', 'accounts', undefined, grants, false), false)

  const revoked = { ...grants, expert: ['reading'] }
  assert.equal(canOpenManagement('expert', 'workspace', 'hangul', revoked, true), false)
  assert.equal(canOpenManagement('expert', 'workspace', 'reading', revoked, true), true)
})
