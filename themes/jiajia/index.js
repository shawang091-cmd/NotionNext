import Head from 'next/head'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { useGlobal } from '@/lib/global'
import { siteConfig } from '@/lib/config'
import styles from './journal.module.css'
import { useCompactHeader, usePageMotion } from './useJournalMotion'
import { JOURNAL_SECTIONS, sectionForPost, journalDate } from '@/lib/jiajia/journal.mjs'
import { isAlbumPost } from '@/lib/jiajia/photos.mjs'
import Timeline from './Timeline'

const NotionPage = dynamic(() => import('@/components/NotionPage'))
const Comment = dynamic(() => import('@/components/Comment'))
const TITLE = '苦涩的沙'
export const THEME_CONFIG = { JIAJIA_TITLE: TITLE, TITLE, DESCRIPTION: '生活、学习和随手拍的照片。' }
const navigation = [['/', '首页'], ...JOURNAL_SECTIONS.map(section => [`/journal/${section.key}`, section.title]), ['/archive', '记录'], ['/photos', '相册'], ['/journal/about', '关于']]

export function JournalLink({ href, children, onClick, ...props }) {
  const router = useRouter()
  const theme = router.query.theme
  let target = href || '/'
  if (typeof target === 'string' && target.startsWith('#')) target = router.asPath.split('#')[0] + target
  if (theme && typeof target === 'string' && target.startsWith('/')) {
    const [path, hash] = target.split('#')
    if (!/[?&]theme=/.test(path)) target = `${path}${path.includes('?') ? '&' : '?'}theme=${encodeURIComponent(theme)}${hash ? '#' + hash : ''}`
  }
  const handleClick = event => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === '_blank' || typeof target !== 'string') return
    const [destination, hash] = target.split('#')
    if (destination.split('?')[0] !== router.asPath.split(/[?#]/)[0]) return
    if (!hash && !router.asPath.includes('#')) return
    const anchor = hash ? document.getElementById(decodeURIComponent(hash)) : null
    if (hash && !anchor) return
    event.preventDefault()
    router.push(target, undefined, { scroll: false }).then(() => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      if (anchor) anchor.scrollIntoView({ behavior, block: 'start' })
      else window.scrollTo({ top: 0, behavior })
    }).catch(() => {})
  }
  return <Link href={target} onClick={handleClick} {...props}>{children}</Link>
}

function Mark({ small = false }) {
  return <span className={small ? styles.smallMark : styles.mark} aria-hidden='true'>嘉</span>
}

export function LayoutBase({ children, post }) {
  const { onLoading, isDarkMode, toggleDarkMode, appearancePreference, setAppearancePreference } = useGlobal()
  const router = useRouter()
  const path = router.asPath.split(/[?#]/)[0]
  const headerRef = useRef(null)
  const { compact, hidden } = useCompactHeader(headerRef, router)
  const contentRef = useRef(null)
  const navRef = useRef(null)
  const [indicator, setIndicator] = useState(null)
  const section = sectionForPost(post)
  const active = path === '/' ? (router.asPath.endsWith('#about') ? '/journal/about' : '/') : navigation.some(([href]) => href === path) ? path : isAlbumPost(post) ? '/photos' : post && section ? `/journal/${section.key}` : (post || /^\/(category|tag|search|page)(\/|$)/.test(path)) ? '/archive' : null
  usePageMotion(contentRef, router)
  useEffect(() => {
    const nav = navRef.current
    const update = () => {
      const link = nav?.querySelector('a[aria-current]')
      setIndicator(link ? { left: link.offsetLeft, width: link.offsetWidth } : null)
    }
    update()
    const observer = new ResizeObserver(update)
    if (nav) {
      observer.observe(nav)
      nav.querySelectorAll('a').forEach(link => observer.observe(link))
      const link = nav.querySelector('a[aria-current]')
      const viewport = nav.parentElement
      if (link && (link.offsetLeft < viewport.scrollLeft || link.offsetLeft + link.offsetWidth > viewport.scrollLeft + viewport.clientWidth)) {
        viewport.scrollTo({ left: link.offsetLeft - (viewport.clientWidth - link.offsetWidth) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      }
    }
    return () => observer.disconnect()
  }, [active, compact])
  return <div id='theme-jiajia' className={styles.root} data-dark={isDarkMode ? 'true' : 'false'}>
    <a className={styles.skip} href='#journal-content'>跳到正文</a>
    {onLoading && <div className={styles.progress} role='status' aria-label='正在打开页面' />}
    <header ref={headerRef} className={styles.headerShell} data-compact={compact ? 'true' : 'false'} data-hidden={hidden ? 'true' : 'false'}>
      <div className={styles.header}>
      <JournalLink href='/' className={styles.brand} aria-label={`${TITLE}，首页`}><Mark small /><span>{TITLE}</span></JournalLink>
      <nav className={styles.nav} aria-label='主导航'><div ref={navRef} className={styles.navTrack} data-indicator={indicator ? 'ready' : undefined}>
        {navigation.map(([href, label]) => <JournalLink key={href} href={href} aria-current={active === href ? 'page' : undefined}>{label}</JournalLink>)}
        {indicator && <span className={styles.navIndicator} aria-hidden='true' style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }} />}
      </div></nav>
        <div className={styles.appearance} role='group' aria-label='页面深浅色'>
          <button type='button' className={styles.mode} onClick={toggleDarkMode} aria-label={isDarkMode ? '切换浅色' : '切换深色'} title={isDarkMode ? '切换浅色' : '切换深色'}>{isDarkMode ? '☀' : '☾'}</button>
          <button type='button' className={styles.autoMode} aria-label='跟随系统深浅色' aria-pressed={appearancePreference === 'system'} title='跟随系统深浅色' onClick={() => setAppearancePreference('system')}>自动</button>
        </div>
      </div>
    </header>
    <main id='journal-content' ref={contentRef} className={styles.main}>{children}</main>
    <footer className={styles.footer}><span>{TITLE}</span>{siteConfig('BEI_AN') && <a href={siteConfig('BEI_AN_LINK')} target='_blank' rel='noreferrer'>{siteConfig('BEI_AN')}</a>}</footer>
    <Head>
      <title>{post?.title ? `${post.title} · ${TITLE}` : TITLE}</title>
      <meta name='author' content={TITLE} />
      <meta property='og:site_name' content={TITLE} />
      <meta property='og:title' content={post?.title ? `${post.title} · ${TITLE}` : TITLE} />
      <meta name='theme-color' content='#8D2F26' />
    </Head>
  </div>
}

const labels = value => (Array.isArray(value) ? value : [value]).filter(Boolean)
const dateText = post => journalDate(post).replaceAll('-', '.')

function PostList({ posts = [] }) {
  if (!posts.length) return <p className={styles.empty}>暂无文章</p>
  return <div className={styles.posts}>{posts.map(post => <article key={post.id} className={styles.post}>
    <div className={styles.postText}>
      <div className={styles.meta}>{dateText(post) && <time>{dateText(post)}</time>}{labels(post.category).map(cat => <span key={cat}>{cat}</span>)}{post.password && <span>私密手记</span>}</div>
      <h3><JournalLink href={post.href}>{post.title}</JournalLink></h3>
      {post.summary && <p className={styles.summary}>{post.summary}</p>}
      <JournalLink href={post.href} className={styles.read}>读这篇 <span aria-hidden='true'>↗</span></JournalLink>
    </div>
    {!post.password && post.pageCoverThumbnail && <JournalLink href={post.href} className={styles.cover} tabIndex={-1} aria-hidden='true'><img src={post.pageCoverThumbnail} alt='' loading='lazy' decoding='async' /></JournalLink>}
  </article>)}</div>
}

function Pagination({ page = 1, postCount = 0 }) {
  const router = useRouter()
  const current = Number(page) || 1
  const count = Math.ceil(postCount / Number(siteConfig('POSTS_PER_PAGE', 12)))
  const base = router.asPath.split('?')[0].replace(/\/page\/\d+\/?$/, '').replace(/\/$/, '')
  const href = value => value === 1 ? base || '/' : `${base}/page/${value}`
  if (count < 2) return null
  return <nav className={styles.pagination} aria-label='文章分页'>
    {current > 1 ? <JournalLink href={href(current - 1)}>← 上一页</JournalLink> : <span />}
    <span>{current} / {count}</span>
    {current < count ? <JournalLink href={href(current + 1)}>下一页 →</JournalLink> : <span />}
  </nav>
}

function SectionIcon({ section }) {
  const drawings = {
    life: <><path d='M24 29h40v19a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13V29Z' stroke='currentColor' strokeWidth='1.4'/><path d='M64 33h6a9 9 0 0 1 0 18h-6M16 64h59M35 22v-9M46 22V9' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round'/><circle cx='78' cy='18' r='5' fill='var(--yellow)'/></>,
    study: <><path d='M50 20c-10-7-22-8-36-4v43c14-4 26-3 36 4 10-7 22-8 36-4V16c-14-4-26-3-36 4ZM50 20v43' stroke='currentColor' strokeWidth='1.4'/><path d='M64 13v22l6-4 6 4V13' fill='var(--yellow)'/><path d='m23 29 17 3m-17 8 17 3' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round'/></>,
    travel: <><circle cx='72' cy='16' r='5' fill='var(--yellow)'/><path d='m12 51 23-31 19 25 12-15 23 29H65M27 31l8 5 7-7M17 63h21c21 0 25-14 9-14' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round' strokeLinejoin='round'/></>,
    essays: <><path d='M58 13H20v51h51V43M29 26h21M29 36h13M29 54h17' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round'/><path d='m48 42 5-13 24-19 9 11-24 19-14 2Z' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4' strokeLinejoin='round'/><path d='m70 16 9 11-6 5-9-11Z' fill='var(--yellow)'/><path d='m53 29 9 11' stroke='currentColor' strokeWidth='1.4'/></>
  }
  return <svg viewBox='0 0 100 75' fill='none' aria-hidden='true'>{drawings[section]}</svg>
}

export function LayoutIndex(props) {
  const scrollToContent = event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const content = document.getElementById('home-sections')
    if (!content) return
    event.preventDefault()
    // Keep this within the page: routing to a hash can jump before scrolling.
    content.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    })
  }
  return <>
    <section className={styles.hero}>
      <div><h1><span>嘉嘉有本</span><span className={styles.titleUnderline}>难念的经</span></h1><a className={styles.heroLink} href='#home-sections' onClick={scrollToContent}>往下翻翻 <span aria-hidden='true'>↓</span></a></div>
      <div className={styles.heroNote} aria-hidden='true'><Mark /></div>
    </section>
    <nav id='home-sections' className={styles.homeCollections} aria-label='首页栏目'>
      {JOURNAL_SECTIONS.map(section => <JournalLink href={`/journal/${section.key}`} key={section.key} className={styles.collectionLink}>
        <SectionIcon section={section.key} />
        <span className={styles.collectionTitle}>{section.title}</span><span className={styles.collectionArrow} aria-hidden='true'>↗</span>
      </JournalLink>)}
      <JournalLink href='/archive' className={styles.collectionLink}>
        <svg viewBox='0 0 100 75' fill='none' aria-hidden='true'><path d='M17 19h56a14 14 0 0 1 0 28H28' stroke='currentColor' strokeWidth='1.4'/><circle cx='17' cy='19' r='5' fill='var(--yellow)'/><circle cx='49' cy='19' r='4' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4'/><circle cx='59' cy='47' r='4' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4'/><circle cx='28' cy='47' r='5' fill='var(--yellow)'/><path d='M13 63h34' stroke='currentColor' strokeWidth='1.4'/></svg>
        <span className={styles.collectionTitle}>记录</span><span className={styles.collectionArrow} aria-hidden='true'>↗</span>
      </JournalLink>
      <JournalLink href='/photos' className={styles.collectionLink}>
        <svg viewBox='0 0 100 75' fill='none' aria-hidden='true'><path d='M14 15h66v48H14z' stroke='currentColor' strokeWidth='1.4' transform='rotate(-8 47 39)'/><path d='M25 10h62v49H25z' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4'/><circle cx='67' cy='25' r='5' fill='var(--yellow)'/><path d='m31 49 15-17 11 12 7-8 17 13' stroke='currentColor' strokeWidth='1.4'/></svg>
        <span className={styles.collectionTitle}>相册</span><span className={styles.collectionArrow} aria-hidden='true'>↗</span>
      </JournalLink>
    </nav>
    <div className={styles.homeColumns}>
      <section id='recent' className={styles.recent}><div className={styles.sectionHeading}><h2>最近写的</h2><JournalLink href='/archive'>所有手记 ↗</JournalLink></div><PostList posts={props.posts} /><Pagination {...props} /></section>
      <aside className={styles.aside}>
        <section id='about' className={styles.about}><h2>你好，我是苦涩的沙。</h2></section>
        <JournalLink href='/photos' className={styles.albumTeaser}><svg viewBox='0 0 100 75' fill='none' aria-hidden='true'><path d='M14 15h66v48H14z' stroke='currentColor' strokeWidth='1.4' transform='rotate(-8 47 39)'/><path d='M25 10h62v49H25z' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4'/><circle cx='67' cy='25' r='5' fill='var(--yellow)'/><path d='m31 49 15-17 11 12 7-8 17 13' stroke='currentColor' strokeWidth='1.4'/></svg><div><h2>相册 <span aria-hidden='true'>↗</span></h2></div></JournalLink>
      </aside>
    </div>
  </>
}

export function LayoutPostList(props) {
  const router = useRouter()
  const name = router.query.category || router.query.tag
  return <section className={styles.listPage}><PageHeading title={name || '手记'} /><PostList posts={props.posts} /><Pagination {...props} /></section>
}

export function PageHeading({ title }) {
  return <header className={styles.pageHeading}><Head><title>{title} · {TITLE}</title><meta property='og:title' content={`${title} · ${TITLE}`} /></Head><h1>{title}</h1></header>
}

export function LayoutArchive(props) {
  return <Timeline {...props} />
}

function JournalSection({ section, posts = [] }) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(12)
  const term = query.trim().toLocaleLowerCase()
  const filtered = posts.filter(post => `${post.title} ${post.summary || ''} ${labels(post.tags).join(' ')}`.toLocaleLowerCase().includes(term))
  return <section className={styles.listPage}><PageHeading title={section.title} /><div className={styles.sectionTrail}><span>{posts.length} 篇手记</span><JournalLink href='/archive'>按时间翻阅 ↗</JournalLink></div>{posts.length > 0 && <label className={styles.search}><span>在{section.title}里找一篇</span><input type='search' placeholder='搜标题、摘要或标签' value={query} onChange={event => { setQuery(event.target.value); setLimit(12) }} /></label>}<div key={query} className={styles.sectionEnter}>{filtered.length ? <><PostList posts={filtered.slice(0, limit)} />{filtered.length > limit && <button className={styles.loadMore} type='button' onClick={() => setLimit(value => value + 12)}>再翻一些 · 还有 {filtered.length - limit} 篇</button>}</> : <div className={styles.collectionEmpty}><span aria-hidden='true'>—</span><h2>{posts.length ? '未找到文章' : '暂无文章'}</h2><JournalLink href='/archive'>查看记录 ↗</JournalLink></div>}</div><p className={styles.resultCount} aria-live='polite'>{query && `找到 ${filtered.length} 篇手记`}</p></section>
}

export function LayoutJournalSection({ journalSection, posts }) {
  if (journalSection === 'about') return <section className={styles.aboutPage}><PageHeading title='关于这里' /><div className={styles.aboutPaper}><Mark /><div><h2>你好，我是苦涩的沙。</h2></div></div><div className={styles.aboutLinks}><JournalLink href='/archive'>记录 ↗</JournalLink><JournalLink href='/photos'>相册 ↗</JournalLink></div></section>
  const section = JOURNAL_SECTIONS.find(item => item.key === journalSection)
  if (!section) return <Layout404 />
  return <JournalSection key={section.key} section={section} posts={posts} />
}

export function LayoutSearch(props) {
  return <section className={styles.listPage}><PageHeading title='搜索' /><PostList posts={props.posts} /><Pagination {...props} /></section>
}

function LockedArticle({ validPassword }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  return <form className={styles.lock} onSubmit={async e => { e.preventDefault(); const valid = await validPassword?.(password); if (!valid) setError('密码不对，再试一次。') }}><label htmlFor='journal-password'>这篇手记需要密码</label><div><input id='journal-password' type='password' value={password} onChange={e => setPassword(e.target.value)} required /><button type='submit'>打开</button></div><p role='alert'>{error}</p></form>
}

export function LayoutSlug(props) {
  const { post, lock, validPassword } = props
  if (!post) return <Layout404 />
  const hasComments = ['COMMENT_WALINE_SERVER_URL', 'COMMENT_TWIKOO_ENV_ID', 'COMMENT_GISCUS_REPO', 'COMMENT_UTTERANCES_REPO', 'COMMENT_VALINE_APP_ID'].some(key => siteConfig(key))
  return <article className={styles.article}>
    <JournalLink href='/archive' className={styles.back}>← 回到手记</JournalLink>
    <header className={styles.articleHeader}><div className={styles.meta}><time>{dateText(post)}</time>{labels(post.category).map(cat => <span key={cat}>{cat}</span>)}</div><h1>{post.title}</h1></header>
    {lock ? <LockedArticle validPassword={validPassword} /> : <><div className={styles.notionBody}><NotionPage post={post} /></div><div className={styles.articleEnd}><JournalLink href='/archive'>再翻一篇 ↗</JournalLink></div>{hasComments && <Comment frontMatter={post} />}</>}
  </article>
}

export function Layout404() {
  return <section className={styles.notFound}><p className={styles.eyebrow}>404</p><h1>这一页没找着。</h1><JournalLink href='/'>回首页看看 →</JournalLink></section>
}

export function LayoutCategoryIndex({ categoryOptions = [] }) {
  return <section className={styles.listPage}><PageHeading title='分类' /><div className={styles.filters}>{categoryOptions.map(item => <JournalLink key={item.name} href={`/category/${encodeURIComponent(item.name)}`}>{item.name}</JournalLink>)}</div></section>
}

export function LayoutTagIndex({ tagOptions = [] }) {
  return <section className={styles.listPage}><PageHeading title='标签' /><div className={styles.filters}>{tagOptions.map(item => <JournalLink key={item.name} href={`/tag/${encodeURIComponent(item.name)}`}>{item.name}</JournalLink>)}</div></section>
}
