import test from 'node:test'
import assert from 'node:assert/strict'
import { contentSlug } from '../lib/utils/contentSlug.mjs'

test('new articles and albums receive stable unique addresses without manual input', () => {
  for (const type of ['Post', 'Page']) {
    for (const slug of [undefined, null, '', '  \n ']) {
      const page = { type, id: '42eded56-6a30-811e-81e9-fb4999ccd822', slug, title: '原题目' }
      assert.equal(contentSlug(page), page.id)
      assert.equal(contentSlug({ ...page, title: '改过的题目' }), page.id)
      assert.notEqual(contentSlug({ ...page, id: 'another-page' }), contentSlug(page))
    }
  }
})

test('existing custom paths and external links remain intact', () => {
  for (const slug of ['my-first-post', 'album/campus', 'https://example.com/story']) {
    assert.equal(contentSlug({ id: 'fallback', slug }), slug)
    assert.equal(contentSlug({ id: 'fallback', slug: ` ${slug} ` }), slug)
  }
})
