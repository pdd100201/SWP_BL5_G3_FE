import assert from 'node:assert/strict'
import test from 'node:test'
import { learningModuleAt, learningPaths, modules } from './learningModules.js'

test('each learning entry identifies its module, including detail and companion screens', () => {
  for (const { id } of modules) assert.equal(learningModuleAt(learningPaths[id]), id)

  const screens = {
    '/learn/hangul/practice': 'hangul',
    '/hangul/letter-1/writing': 'hangul',
    '/recognize': 'hangul',
    '/learn/reading/practice': 'reading',
    '/grammar': 'reading',
    '/learn/topik/set/demo': 'topik',
    '/learn/shadowing/greetings': 'shadowing',
    '/community-shadowing/greetings': 'shadowing',
    '/pronunciation': 'shadowing',
  }
  for (const [path, id] of Object.entries(screens)) assert.equal(learningModuleAt(path), id)
  assert.equal(learningModuleAt('/manage/catalog/topik'), undefined)
})
