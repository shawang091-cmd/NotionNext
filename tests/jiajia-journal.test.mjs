import test from 'node:test'
import assert from 'node:assert/strict'
import { groupByYear, groupPhotoAlbums, inSection, journalDate, journalPosts, timelinePosition } from '../lib/jiajia/journal.mjs'

const post = { id: 'entry', type: 'Post', status: 'Published', title: '手记', category: ['学习'], publishDay: '2026-12-06' }

test('collections exclude unpublished, locked, non-post and album entries and sort by date', () => {
  const result = journalPosts([
    { ...post, id: 'older', publishDay: '2025-10-01' }, post,
    { ...post, id: 'undated', publishDay: '' },
    { ...post, id: 'draft', status: 'Draft' },
    { ...post, id: 'locked', password: 'secret' },
    { ...post, id: 'page', type: 'Page' },
    { ...post, id: 'album', tags: ['照片'] },
    { ...post, id: 'invisible', status: 'Invisible' }
  ])
  assert.deepEqual(result.map(item => item.id), ['entry', 'older', 'undated'])
  assert.deepEqual(groupByYear(result).map(group => group.year), ['2026', '2025', '未标日期'])
  assert.equal(journalDate({ publishDay: 'bad-date' }), '')
  assert.equal(journalDate({ ...post, date: { start_date: '2024-01-02' } }), '2024-01-02')
})
test('section matching accepts single and multiple labels without guessing from titles', () => {
  assert.equal(inSection({ ...post, category: '学习' }, 'study'), true)
  assert.equal(inSection({ ...post, category: '日常' }, 'life'), true)
  assert.equal(inSection({ ...post, tags: ['旅行'] }, 'travel'), true)
  assert.equal(inSection({ ...post, category: [], title: '生活' }, 'life'), false)
  assert.equal(inSection(post, 'unknown'), false)
})
test('timeline winds across full rows and keeps partial last rows in sequence', () => {
  for (const columns of [2, 4]) {
    const positions = Array.from({ length: 13 }, (_, index) => timelinePosition(index, columns))
    assert.equal(new Set(positions.map(position => `${position.row}-${position.column}`)).size, 13)
    assert.equal(positions[columns - 1].column, columns)
    assert.equal(positions[columns].column, columns)
    assert.equal(positions[columns * 2 - 1].column, 1)
    assert.equal(positions[columns * 2].column, 1)
  }
})
test('same-named albums stay separate; empty albums and complete photo counts are retained', () => {
  const albums = [{ id: 'a', title: '周末' }, { id: 'b', title: '周末' }, { id: 'empty', title: '以后再拍' }]
  const photos = [{ id: '1', albumId: 'a', album: '周末' }, { id: '2', albumId: 'b', album: '周末' }, { id: '3', albumId: 'a', album: '周末' }]
  const groups = groupPhotoAlbums(photos, albums)
  assert.deepEqual(groups.map(group => group.photos.length), [2, 1, 0])
  assert.equal(groups.flatMap(group => group.photos).length, photos.length)
  assert.equal(groupPhotoAlbums([{ id: 'legacy', album: '旧相册', href: '/old' }])[0].id, '/old')
})
