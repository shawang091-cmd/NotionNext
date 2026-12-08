import { isAlbumPost } from './photos.mjs'
import { newestPostsFirst } from '../utils/postOrder.mjs'

export const JOURNAL_SECTIONS = [
  { key: 'life', title: '生活', subtitle: '日子里的小事，也值得记一笔。', labels: ['生活', '日常', '生活记录', '生活随记'] },
  { key: 'study', title: '学习', subtitle: '学到的、想通的，还有没弄明白的。', labels: ['学习', '学习笔记', '笔记', '读书', '阅读'] },
  { key: 'travel', title: '游记', subtitle: '去过的地方，路上的见闻。', labels: ['游记', '旅行', '旅游', '出游'] },
  { key: 'essays', title: '随笔', subtitle: '想到哪儿，就写到哪儿。', labels: ['随笔', '随想', '心情', '杂记'] }
]

export const journalLabels = value => (Array.isArray(value) ? value : [value]).filter(value => typeof value === 'string' && value.trim()).map(value => value.trim())
export const sectionForPost = post => JOURNAL_SECTIONS.find(section => [...journalLabels(post?.category), ...journalLabels(post?.tags)].some(label => section.labels.includes(label)))
export const inSection = (post, key) => JOURNAL_SECTIONS.find(section => section.key === key)?.labels.some(label => [...journalLabels(post.category), ...journalLabels(post.tags)].includes(label)) || false

export function journalDate(post) {
  const value = post?.date?.start_date || post?.publishDay
  if (value) {
    const day = String(value).slice(0, 10)
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day))) return day
  }
  if (typeof post?.publishDate === 'number' && post.publishDate > 0) {
    const date = new Date(post.publishDate)
    if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10)
  }
  return ''
}

export function journalPosts(posts = []) {
  return posts.filter(post => post?.type === 'Post' && post.status === 'Published' && !post.password && !isAlbumPost(post))
    .sort(newestPostsFirst)
}

export function groupByYear(posts = []) {
  const groups = new Map()
  for (const post of posts) {
    const year = journalDate(post).slice(0, 4) || '未标日期'
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year).push(post)
  }
  return [...groups].map(([year, entries]) => ({ year, entries }))
}

// Preserve chronological DOM order while the desktop path winds across rows.
export function timelinePosition(index, columns) {
  const row = Math.floor(index / columns)
  return { row: row + 1, column: row % 2 ? columns - index % columns : index % columns + 1, reverse: Boolean(row % 2) }
}

export function groupPhotoAlbums(photos = [], albums = []) {
  const groups = new Map(albums.map(album => [album.id, { ...album, photos: [] }]))
  for (const photo of photos) {
    const id = photo.albumId || photo.href || photo.album
    if (!groups.has(id)) groups.set(id, { id, title: photo.album, href: photo.href, date: photo.date, photos: [] })
    groups.get(id).photos.push(photo)
  }
  return [...groups.values()]
}
