import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { cleanPostSummaries, fetchGlobalAllData, getPostBlocks } from '@/lib/db/SiteDataApi'
import { formatNotionBlock } from '@/lib/db/notion/getPostBlocks'
import { adapterNotionBlockMap } from '@/lib/utils/notion.util'
import { extractAlbumPhotos, isAlbumPost } from '@/lib/jiajia/photos.mjs'
import Photos from '@/themes/jiajia/Photos'
import pLimit from 'p-limit'

export default Photos

export async function getStaticProps({ locale }) {
  const props = await fetchGlobalAllData({ from: 'jiajia-photos', locale })
  const albums = (props.allPages || []).filter(isAlbumPost)
  const limit = pLimit(3)
  const collections = await Promise.all(albums.map(post => limit(async () => {
    const raw = await getPostBlocks(post.id, 'jiajia-photos')
    const map = adapterNotionBlockMap(raw)
    if (!map?.block) throw new Error(`Album unavailable: ${post.id}`)
    map.block = formatNotionBlock(map.block)
    return extractAlbumPhotos(map, post, BLOG.NOTION_HOST || 'https://www.notion.so')
  })))
  props.photos = collections.flat()
  props.albums = albums.map(post => ({ id: post.id, title: post.title || '相册', href: post.href || '/', date: String(post.date?.start_date || post.publishDay || '').slice(0, 10) }))
  props.latestPosts = cleanPostSummaries(props.latestPosts)
  delete props.allPages
  return {
    props,
    revalidate: process.env.EXPORT ? undefined : siteConfig('NEXT_REVALIDATE_SECOND', BLOG.NEXT_REVALIDATE_SECOND, props.NOTION_CONFIG)
  }
}
