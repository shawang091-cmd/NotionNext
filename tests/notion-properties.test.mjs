import test from 'node:test'
import assert from 'node:assert/strict'
import { findNotionProperty, normalizeNotionProperties } from '../lib/utils/notionProperties.mjs'
import { contentSlug } from '../lib/utils/contentSlug.mjs'
import { journalPosts, inSection, groupPhotoAlbums } from '../lib/jiajia/journal.mjs'
import { isAlbumPost } from '../lib/jiajia/photos.mjs'

test('Chinese labels preserve publishing, sections, metadata and existing paths', () => {
  const date = { start_date: '2026-12-08' }
  const post = normalizeNotionProperties({
    id: 'entry', '标题 *': '测试', '内容类型 *': ['文章'], '发布状态 *': ['已发布'],
    栏目: ['随笔'], 发布日期: date, 摘要: '原摘要', 标签: ['博客'],
    网址别名: 'existing-path', 访问密码: '', 图标: 'book', 扩展设置: '{}'
  })
  assert.equal(post.title, '测试')
  assert.equal(post.type, 'Post')
  assert.equal(post.status, 'Published')
  assert.equal(post.summary, '原摘要')
  assert.equal(post.date, date)
  assert.deepEqual(post.tags, ['博客'])
  assert.equal(post.password, '')
  assert.equal(post.icon, 'book')
  assert.equal(post.ext, '{}')
  assert.equal(contentSlug(post), 'existing-path')
  assert.equal(inSection(post, 'essays'), true)
  assert.equal(journalPosts([post]).length, 1)
})

test('drafts, hidden entries, unknown statuses and missing types never become published posts', () => {
  for (const status of ['草稿', '隐藏发布', '等待', '']) {
    const post = normalizeNotionProperties({ '内容类型 *': ['文章'], '发布状态 *': [status] })
    assert.equal(journalPosts([post]).length, 0)
  }
  const missing = normalizeNotionProperties({ '发布状态 *': ['已发布'] })
  assert.equal(missing.type, '')
  assert.equal(journalPosts([missing]).length, 0)
  assert.equal(normalizeNotionProperties({ status: ['隐藏发布'] }).status, 'Invisible')
})

test('English and Chinese can coexist during migration; configured property names take precedence', () => {
  for (const type of ['Post', '文章']) for (const status of ['Published', '已发布']) {
    const post = normalizeNotionProperties({ type: [type], status: [status], title: '标题' })
    assert.equal(post.type, 'Post')
    assert.equal(post.status, 'Published')
  }
  const custom = normalizeNotionProperties({ kind: ['Story'], state: ['Ready'], type: ['Page'], 栏目: ['生活记录'] },
    { type: 'kind', status: 'state', type_post: 'Story', status_publish: 'Ready' })
  assert.equal(custom.type, 'Post')
  assert.equal(custom.status, 'Published')
  assert.equal(custom.category, '生活记录')
})

test('album pages and non-article types retain their original meaning', () => {
  const album = normalizeNotionProperties({ id: 'album', '内容类型 *': ['页面'], '发布状态 *': ['已发布'], 栏目: ['相册'] })
  assert.equal(isAlbumPost(album), true)
  assert.equal(journalPosts([album]).length, 0)
  assert.equal(groupPhotoAlbums([], [album]).length, 1)
  for (const [label, type] of [['公告', 'Notice'], ['菜单', 'Menu'], ['子菜单', 'SubMenu'], ['站点配置', 'Config']]) {
    assert.equal(normalizeNotionProperties({ type: [label] }).type, type)
  }
})

test('translated option schemas keep category and tag colors and configured priority', () => {
  const category = { name: '栏目', options: [{ value: '随笔', color: 'brown' }] }
  const tags = { name: '标签', options: [{ value: '博客', color: 'green' }] }
  const custom = { name: 'Topic', options: [] }
  const schema = { categoryId: category, tagsId: tags, customId: custom }
  assert.equal(findNotionProperty(schema, 'category'), category)
  assert.equal(findNotionProperty(schema, 'tags'), tags)
  assert.equal(findNotionProperty(schema, 'category', { category: 'Topic' }), custom)
  assert.equal(findNotionProperty(undefined, 'category'), undefined)
})

test('translated fields do not leave a duplicate unprocessed password in page data', () => {
  const raw = { '访问密码': 'example-password', '标题 *': '私密手记', '内容类型 *': ['文章'] }
  const post = normalizeNotionProperties(raw)
  assert.equal(post.password, 'example-password')
  assert.equal(Object.hasOwn(post, '访问密码'), false)
  assert.equal(Object.hasOwn(post, '标题 *'), false)
  assert.equal(raw['访问密码'], 'example-password')
  assert.equal(normalizeNotionProperties({ status: 'constructor' }).status, 'constructor')
})
