import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogFilterOptions, catalogPresentation, sortCatalogItems } from './catalogPresentation.js'

test('extended catalog presentation keeps domain labels without adding fields', () => {
  assert.equal(catalogPresentation('reading').noun, 'bài đọc')
  const records = [
    { id: 'b', published: { title: 'Bài B', collectionTitle: 'Giao tiếp' } },
    { id: 'a', published: { title: 'Bài A', collectionTitle: 'Đời sống' } },
  ]
  assert.deepEqual(catalogFilterOptions('reading', records), ['Đời sống', 'Giao tiếp'])
  assert.deepEqual(sortCatalogItems('reading', records, { column: 'title', direction: 'asc' }).map(item => item.id), ['a', 'b'])
})
