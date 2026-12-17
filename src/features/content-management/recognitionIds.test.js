import assert from 'node:assert/strict'
import test from 'node:test'
import { nextRecognitionId } from './recognitionIds.js'

test('recognition IDs use a mode-specific three-digit sequence', () => {
  const records = [{ id: 'recognition-meaning-001' }, { id: 'legacy-question' }, { id: 'recognition-listening-001' }]
  assert.equal(nextRecognitionId(records, 'MEANING'), 'recognition-meaning-002')
  assert.equal(nextRecognitionId(records, 'LISTENING'), 'recognition-listening-002')
})
