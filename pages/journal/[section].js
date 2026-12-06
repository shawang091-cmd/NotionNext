import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { cleanPostSummaries, fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { JOURNAL_SECTIONS, inSection, journalPosts } from '@/lib/jiajia/journal.mjs'
import { LayoutJournalSection } from '@/themes/jiajia'

export default LayoutJournalSection

export async function getStaticPaths() {
  return { paths: [...JOURNAL_SECTIONS.map(section => section.key), 'about'].map(section => ({ params: { section } })), fallback: false }
}

export async function getStaticProps({ params, locale }) {
  const section = JOURNAL_SECTIONS.find(item => item.key === params.section)
  if (!section && params.section !== 'about') return { notFound: true }
  const props = await fetchGlobalAllData({ from: `journal-${params.section}`, locale })
  props.journalSection = params.section
  props.posts = section ? cleanPostSummaries(journalPosts(props.allPages || []).filter(post => inSection(post, section.key))) : []
  delete props.allPages
  return { props, revalidate: process.env.EXPORT ? undefined : siteConfig('NEXT_REVALIDATE_SECOND', BLOG.NEXT_REVALIDATE_SECOND, props.NOTION_CONFIG) }
}
