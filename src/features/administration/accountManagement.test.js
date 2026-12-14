import assert from 'node:assert/strict'
import test from 'node:test'
import { accountInitials, filterAccounts, sortAccounts } from './accountManagement.js'

const accounts = [
  { id: 1, displayName: 'Demo Manager', email: 'manager@dami.local', role: 'MANAGER', status: 'ACTIVE' },
  { id: 2, displayName: 'Demo Learner', email: 'learner@dami.local', role: 'LEARNER', status: 'LOCKED' },
]

test('account management derives initials and filters all visible identity fields', () => {
  assert.equal(accountInitials(accounts[0]), 'DM')
  assert.deepEqual(filterAccounts(accounts, { query: 'manager' }).map(account => account.id), [1])
  assert.deepEqual(filterAccounts(accounts, { role: 'LEARNER', status: 'LOCKED' }).map(account => account.id), [2])
})

test('account management sorts without mutating API results', () => {
  assert.deepEqual(sortAccounts(accounts, { column: 'displayName' }).map(account => account.id), [2, 1])
  assert.deepEqual(accounts.map(account => account.id), [1, 2])
})
