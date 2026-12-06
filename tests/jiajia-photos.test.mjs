import test from 'node:test'
import assert from 'node:assert/strict'
import { extractAlbumPhotos, isAlbumPost } from '../lib/jiajia/photos.mjs'

const post = { id: 'aa-bb', type: 'Post', status: 'Published', tags: ['���'], title: '��ĩ', href: '/article/weekend' }
const img = (id, src = 'https://images.example/photo.jpg') => ({ value: { id, type: 'image', properties: { source: [[src]], caption: [['һ����']] } } })
const map = { block: {
  aabb: { value: { type: 'page', content: ['photo', 'nested', 'database', 'deleted', 'sync'] } },
  photo: img('photo'),
  nested: { value: { type: 'page', content: ['private'] } },
  database: { value: { type: 'collection_view', content: ['private'] } },
  sync: { value: { type: 'transclusion_reference', content: ['private'] } },
  deleted: { value: { ...img('deleted').value, alive: false } },
  private: img('private'),
  unrelated: img('unrelated')
} }

test('only explicitly published and unlocked albums qualify', () => {
  assert.equal(isAlbumPost(post), true)
  for (const changes of [{ status: 'Draft' }, { status: 'Invisible' }, { password: 'secret' }, { type: 'Config' }, { tags: [] }]) {
    assert.equal(isAlbumPost({ ...post, ...changes }), false)
    assert.deepEqual(extractAlbumPhotos(map, { ...post, ...changes }), [])
  }
})
test('walks only the root content; excludes unrelated, nested, deleted and synced content', () => {
  const photos = extractAlbumPhotos(map, post)
  assert.equal(photos.length, 1)
  assert.equal(photos[0].caption, 'һ����')
  assert.equal(photos[0].href, '/article/weekend')
})
test('handles nested Notion values, cyclic content and unsafe sources', () => {
  const data = { block: {
    aabb: { value: { value: { type: 'page', content: ['row'] } } },
    row: { value: { type: 'column', content: ['row', 'bad', 'ok'] } },
    bad: img('bad', 'javascript:alert(1)'),
    ok: { value: { value: img('ok', 'attachment:photo.jpg').value } }
  } }
  const result = extractAlbumPhotos(data, post)
  assert.equal(result.length, 1)
  assert.match(result[0].src, /^https:\/\/www.notion.so\/image\//)
})
