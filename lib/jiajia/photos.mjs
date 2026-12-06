// Only explicitly published, unlocked album entries may contribute photos.
const labels = value => (Array.isArray(value) ? value : [value]).filter(Boolean)
const key = value => String(value || '').replaceAll('-', '').toLowerCase()

export function isAlbumPost(post) {
  return ['Post', 'Page'].includes(post?.type) &&
    post.status === 'Published' && !post.password &&
    [...labels(post.tags), ...labels(post.category)].some(tag => ['相册', '照片'].includes(tag))
}

export function extractAlbumPhotos(recordMap, post, notionHost = 'https://www.notion.so') {
  if (!isAlbumPost(post)) return []
  const blocks = new Map(Object.entries(recordMap?.block || {}).map(([id, entry]) => {
    const block = entry?.value?.value || entry?.value || entry
    return [key(id), block]
  }))
  const root = blocks.get(key(post.id))
  if (!root) return []
  const photos = []
  const visited = new Set()
  const text = value => Array.isArray(value) ? value.map(part => part?.[0] || '').join('') : ''
  function walk(id, isRoot = false) {
    const normalized = key(id)
    if (visited.has(normalized)) return
    visited.add(normalized)
    const block = blocks.get(normalized)
    if (!block || block.alive === false) return
    // Never cross a nested page, database, or a synced block boundary.
    if (!isRoot && ['page', 'collection_view', 'collection_view_page', 'transclusion_container', 'transclusion_reference'].includes(block.type)) return
    if (block.type === 'image') {
      let src = block.format?.display_source || text(block.properties?.source)
      if (src?.startsWith('/')) src = notionHost + src
      if (src?.startsWith('attachment:') || /^https:\/\/(?:s3[.-].*amazonaws\.com|prod-files-secure\.s3\..*amazonaws\.com)\//.test(src || '')) {
        src = `${notionHost}/image/${encodeURIComponent(src)}?table=block&id=${block.id || id}`
      }
      if (/^https?:\/\//i.test(src || '')) {
        photos.push({
          id: `${post.id}-${block.id || id}`,
          src,
          caption: text(block.properties?.caption),
          albumId: post.id,
          album: post.title || '相册',
          href: post.href || '/',
          date: String(post.date?.start_date || post.publishDay || '').slice(0, 10)
        })
      }
    }
    for (const child of block.content || []) walk(child)
  }
  walk(post.id, true)
  return photos
}
