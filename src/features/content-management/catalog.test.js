import assert from 'node:assert/strict'
import test from 'node:test'
import { initialCatalog, parseCatalogItem, publishedItems, updateCatalog } from './catalog.js'

test('editing published content preserves the student copy until explicit publication', () => {
  const [original] = publishedItems(initialCatalog.hangul)
  const changed = { ...original, note: 'Hướng dẫn đã sửa' }
  const revised = updateCatalog(initialCatalog.hangul, original.id, 'draft', changed)
  assert.equal(publishedItems(revised)[0].note, original.note)
  const published = updateCatalog(revised, original.id, 'publish')
  assert.equal(publishedItems(published)[0].note, changed.note)
  const archived = updateCatalog(published, original.id, 'archive')
  assert.equal(publishedItems(archived).some(item => item.id === original.id), false)
  assert.equal(archived[0].draft.note, changed.note)
})

test('validates Hangul stroke input and ordered Shadowing timestamps', () => {
  const letter = new Map(Object.entries({
    text: 'ㅏ', sound: '아', word: '아기', meaning: 'Em bé', note: 'Nét dọc', paths: 'M130 55 L130 245\nM130 150 L205 150',
  }))
  assert.deepEqual(parseCatalogItem('hangul', letter).data.paths, ['M130 55 L130 245', 'M130 150 L205 150'])
  letter.set('paths', '<script>')
  assert.ok(parseCatalogItem('hangul', letter).error)
  letter.set('paths', 'M130 55 L130 245')
  assert.match(parseCatalogItem('hangul', letter).error, /cần đúng 2 nét/)
  const video = new Map(Object.entries({ title: 'Hội thoại', author: 'Dami', videoId: 'c3lzZkgKZYo', end: '20' }))
  const first = { start: '4', korean: '안녕하세요', romanization: '', meaning: 'Chào bạn' }
  assert.equal(parseCatalogItem('shadowing', video, [first]).data.cues[0].start, 4)
  assert.ok(parseCatalogItem('shadowing', video, [first, { ...first, start: '3' }]).error)
})

test('converts TOPIK answer positions to the existing grader format', () => {
  const testFields = new Map(Object.entries({ title: 'Đề đọc', duration: '5', level: 'TOPIK II' }))
  const question = { section: 'Đọc', prompt: 'Chọn nghề', source: '저는 학생입니다.', options: 'Giáo viên\nHọc sinh', correct: '2' }
  const { data } = parseCatalogItem('topik', testFields, [question])
  assert.equal(data.questions[0].correct, 1)
  assert.equal(data.questions[0].korean, question.source)
  assert.ok(parseCatalogItem('topik', testFields, [{ ...question, correct: '3' }]).error)
})
