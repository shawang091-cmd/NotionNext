// A blank address gets a stable page ID, so writing never requires a slug.
// Keep explicit addresses (including external URLs) unchanged apart from whitespace.
export function contentSlug({ slug, id }) {
  return typeof slug === 'string' && slug.trim() ? slug.trim() : id
}
