const timestamp = value => {
  if (value == null || value === '') return 0
  const time = typeof value === 'number' ? value : Date.parse(value)
  return Number.isFinite(time) ? time : 0
}

const publishedAt = post => timestamp(post?.date?.start_date) ||
  timestamp(post?.publishDate) || timestamp(post?.publishDay) ||
  timestamp(post?.createdDate)

// Use this before pagination and in journal collections. Editing an old post
// must not move it ahead of newer writing; creation time breaks publication ties.
export function newestPostsFirst(a, b) {
  return publishedAt(b) - publishedAt(a) ||
    timestamp(b?.createdDate) - timestamp(a?.createdDate)
}
