import test from 'node:test'
import assert from 'node:assert/strict'
import { newestPostsFirst } from '../lib/utils/postOrder.mjs'
import { journalPosts } from '../lib/jiajia/journal.mjs'

const post = { type: 'Post', status: 'Published' }

test('newest publication sorts first before pagination, independent of Notion order', () => {
  const rows = Array.from({ length: 15 }, (_, i) => ({
    ...post, id: String(i + 1), publishDate: Date.UTC(2026, 11, i + 1)
  }))
  const sorted = [...rows].sort(newestPostsFirst)
  assert.deepEqual(sorted.slice(0, 12).map(p => p.id),
    ['15', '14', '13', '12', '11', '10', '9', '8', '7', '6', '5', '4'])
  assert.deepEqual(sorted.slice(12).map(p => p.id), ['3', '2', '1'])
  assert.equal(rows[0].id, '1')
})

test('same publication date uses creation time, never last edited time', () => {
  const day = { start_date: '2026-12-06' }
  const rows = [
    { ...post, id: 'older', date: day, createdDate: Date.UTC(2026, 11, 6, 8), lastEditedDate: '2026-12-10' },
    { ...post, id: 'newer', date: day, createdDate: Date.UTC(2026, 11, 6, 10) }
  ]
  assert.deepEqual([...rows].sort(newestPostsFirst).map(p => p.id), ['newer', 'older'])
  assert.deepEqual(journalPosts(rows).map(p => p.id), ['newer', 'older'])
})

test('blank and legacy dates fall back safely; exact ties retain their order', () => {
  const rows = [
    { ...post, id: 'undated', publishDate: NaN },
    { ...post, id: 'legacy', publishDay: '2026-12-05' },
    { ...post, id: 'created', createdDate: '2026-12-07T10:00:00Z' },
    { ...post, id: 'explicit', date: { start_date: '2026-12-06' }, publishDay: '2026-12-09' },
    { ...post, id: 'tie-a', publishDay: '2026-12-04' },
    { ...post, id: 'tie-b', publishDay: '2026-12-04' }
  ]
  assert.deepEqual([...rows].sort(newestPostsFirst).map(p => p.id),
    ['created', 'explicit', 'legacy', 'tie-a', 'tie-b', 'undated'])
})
