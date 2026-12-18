import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeSyllables, questionFormValues, questionPreview, questionTokens } from './gameBoxQuestionView.js'

test('normalizes legacy Hangul block strings for view and edit', () => {
  const question = { meaning: 'Trái tim', syllables: '마=ㅁ,ㅏ\n음=ㅇ,ㅡ,ㅁ' }
  assert.deepEqual(normalizeSyllables(question.syllables), [
    { char: '마', jamos: ['ㅁ', 'ㅏ'] },
    { char: '음', jamos: ['ㅇ', 'ㅡ', 'ㅁ'] },
  ])
  assert.deepEqual(questionTokens('hangul_block', question), ['마', '음'])
  assert.equal(questionPreview('hangul_block', question), '마음 · Trái tim')
  assert.equal(questionFormValues('hangul_block', question).syllables, '마=ㅁ,ㅏ\n음=ㅇ,ㅡ,ㅁ')
})

test('normalizes legacy audio and sentence strings for view and edit', () => {
  const audio = { word: '학교', meaning: 'Trường học', answer: '학, 교' }
  const sentence = { prompt: 'Tôi học tiếng Hàn.', correct: '저는 한국어를 공부해요' }
  assert.deepEqual(questionTokens('audio_snap', audio), ['학', '교'])
  assert.equal(questionFormValues('audio_snap', audio).answer, '학, 교')
  assert.deepEqual(questionTokens('sentence_domino', sentence), ['저는', '한국어를', '공부해요'])
  assert.equal(questionFormValues('sentence_domino', sentence).correct, '저는 한국어를 공부해요')
})
