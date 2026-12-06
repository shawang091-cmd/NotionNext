import Head from 'next/head'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useGlobal } from '@/lib/global'
import { siteConfig } from '@/lib/config'
import styles from './journal.module.css'

const NotionPage = dynamic(() => import('@/components/NotionPage'))
const Comment = dynamic(() => import('@/components/Comment'))
const TITLE = '�μ��б�����ľ�'
export const THEME_CONFIG = { JIAJIA_TITLE: TITLE }

export function JournalLink({ href, children, ...props }) {
  const router = useRouter()
  const theme = router.query.theme
  let target = href || '/'
  if (theme && typeof target === 'string' && target.startsWith('/')) {
    const [path, hash] = target.split('#')
    target = `${path}${path.includes('?') ? '&' : '?'}theme=${encodeURIComponent(theme)}${hash ? '#' + hash : ''}`
  }
  return <Link href={target} {...props}>{children}</Link>
}

function Mark({ small = false }) {
  return <span className={small ? styles.smallMark : styles.mark} aria-hidden='true'>��</span>
}

export function LayoutBase({ children, post }) {
  const { onLoading, isDarkMode, toggleDarkMode } = useGlobal()
  const router = useRouter()
  const path = router.asPath.split('?')[0]
  return <div className={styles.root} data-dark={isDarkMode ? 'true' : 'false'}>
    <Head>
      <title>{post?.title ? `${post.title} �� ${TITLE}` : TITLE}</title>
      <meta name='theme-color' content='#8D2F26' />
    </Head>
    <a className={styles.skip} href='#journal-content'>��������</a>
    {onLoading && <div className={styles.progress} role='status' aria-label='���ڴ�ҳ��' />}
    <header className={styles.header}>
      <JournalLink href='/' className={styles.brand} aria-label={`${TITLE}����ҳ`}><Mark small /><span>�με��ּ�</span></JournalLink>
      <nav className={styles.nav} aria-label='������'>
        {[['/', '��ҳ'], ['/archive', '�ּ�'], ['/photos', '���']].map(([href, label]) => <JournalLink key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</JournalLink>)}
        <JournalLink href='/#about'>����</JournalLink>
        <button className={styles.mode} onClick={toggleDarkMode} aria-label={isDarkMode ? '�л�ǳɫ' : '�л���ɫ'} title={isDarkMode ? '�л�ǳɫ' : '�л���ɫ'}>{isDarkMode ? '?' : '?'}</button>
      </nav>
    </header>
    <main id='journal-content' className={styles.main}>{children}</main>
    <footer className={styles.footer}><span>{TITLE}</span><span>���������������������ǡ�</span>{siteConfig('BEI_AN') && <a href={siteConfig('BEI_AN_LINK')} target='_blank' rel='noreferrer'>{siteConfig('BEI_AN')}</a>}</footer>
  </div>
}

const labels = value => (Array.isArray(value) ? value : [value]).filter(Boolean)
const dateText = post => String(post?.publishDay || post?.date?.start_date || '').slice(0, 10).replaceAll('-', '.')

function PostList({ posts = [] }) {
  if (!posts.length) return <p className={styles.empty}>���ﻹû���ּǣ���Щ��������������</p>
  return <div className={styles.posts}>{posts.map(post => <article key={post.id} className={styles.post}>
    <div className={styles.postText}>
      <div className={styles.meta}>{dateText(post) && <time>{dateText(post)}</time>}{labels(post.category).map(cat => <span key={cat}>{cat}</span>)}{post.password && <span>˽���ּ�</span>}</div>
      <h3><JournalLink href={post.href}>{post.title}</JournalLink></h3>
      {post.summary && <p className={styles.summary}>{post.summary}</p>}
      <JournalLink href={post.href} className={styles.read}>����ƪ <span aria-hidden='true'>�J</span></JournalLink>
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
  return <nav className={styles.pagination} aria-label='���·�ҳ'>
    {current > 1 ? <JournalLink href={href(current - 1)}>�� ��һҳ</JournalLink> : <span />}
    <span>{current} / {count}</span>
    {current < count ? <JournalLink href={href(current + 1)}>��һҳ ��</JournalLink> : <span />}
  </nav>
}

export function LayoutIndex(props) {
  return <>
    <section className={styles.hero}>
      <div><p className={styles.eyebrow}>���� �� ѧϰ �� ���ּ�</p><h1><span>�μ��б�</span><span className={styles.titleUnderline}>����ľ�</span></h1><p className={styles.heroText}>�����׵ģ�û�����׵ģ����ȼ�������</p><JournalLink className={styles.heroLink} href='#recent'>���·��� <span aria-hidden='true'>��</span></JournalLink></div>
      <div className={styles.heroNote} aria-hidden='true'><span className={styles.noteTop}>�με��ճ�</span><Mark /><span className={styles.noteBottom}>һҳһҳ������д��</span></div>
    </section>
    <div className={styles.homeColumns}>
      <section id='recent' className={styles.recent}><div className={styles.sectionHeading}><h2>���д��</h2><JournalLink href='/archive'>�����ּ� �J</JournalLink></div><PostList posts={props.posts} /><Pagination {...props} /></section>
      <aside className={styles.aside}>
        <section id='about' className={styles.about}><span className={styles.sectionLabel}>��������</span><h2>��ã����ǼμΡ�</h2><p>�����һЩ�������С�¡�ѧϰʱ�ıʼǣ����������ĵ���Ƭ��</p><p>��һ����ú����ף�����������¼��</p><span className={styles.signature}>�μ�</span></section>
        <JournalLink href='/photos' className={styles.albumTeaser}><svg viewBox='0 0 100 75' fill='none' aria-hidden='true'><path d='M14 15h66v48H14z' stroke='currentColor' strokeWidth='1.4' transform='rotate(-8 47 39)'/><path d='M25 10h62v49H25z' fill='var(--paper)' stroke='currentColor' strokeWidth='1.4'/><circle cx='67' cy='25' r='5' fill='var(--yellow)'/><path d='m31 49 15-17 11 12 7-8 17 13' stroke='currentColor' strokeWidth='1.4'/></svg><div><h2>��� <span aria-hidden='true'>�J</span></h2><p>����ƬҲ�������</p></div></JournalLink>
      </aside>
    </div>
  </>
}

export function LayoutPostList(props) {
  const router = useRouter()
  const name = router.query.category || router.query.tag
  return <section className={styles.listPage}><PageHeading title={name || '�ּ�'} subtitle='��������£��α��ϵ��¡�' /><PostList posts={props.posts} /><Pagination {...props} /></section>
}

export function PageHeading({ title, subtitle }) {
  return <header className={styles.pageHeading}><p className={styles.eyebrow}>�με��ּ�</p><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</header>
}

export function LayoutArchive({ posts = [] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ȫ��')
  const categories = [...new Set(posts.flatMap(post => labels(post.category)))]
  const filtered = posts.filter(post => (category === 'ȫ��' || labels(post.category).includes(category)) && `${post.title} ${post.summary || ''} ${labels(post.tags).join(' ')}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
  return <section className={styles.listPage}><PageHeading title='�ּ�' subtitle='��������£��α��ϵ��¡�' /><label className={styles.search}><span>��һƪ�ּ�</span><input type='search' placeholder='�ѱ��⡢ժҪ���ǩ' value={query} onChange={e => setQuery(e.target.value)} /></label><div className={styles.filters} aria-label='������ɸѡ'>{['ȫ��', ...categories].map(cat => <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>{cat}</button>)}</div><p className={styles.resultCount} aria-live='polite'>{filtered.length} ƪ�ּ�</p>{filtered.length ? <PostList posts={filtered} /> : <p className={styles.empty}>û�ҵ���ƪ�ּǣ����������ԡ�</p>}</section>
}

export function LayoutSearch(props) {
  return <section className={styles.listPage}><PageHeading title='����' /><PostList posts={props.posts} /><Pagination {...props} /></section>
}

function LockedArticle({ validPassword }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  return <form className={styles.lock} onSubmit={async e => { e.preventDefault(); const valid = await validPassword?.(password); if (!valid) setError('���벻�ԣ�����һ�Ρ�') }}><label htmlFor='journal-password'>��ƪ�ּ���Ҫ����</label><div><input id='journal-password' type='password' value={password} onChange={e => setPassword(e.target.value)} required /><button type='submit'>��</button></div><p role='alert'>{error}</p></form>
}

export function LayoutSlug(props) {
  const { post, lock, validPassword } = props
  if (!post) return <Layout404 />
  const hasComments = ['COMMENT_WALINE_SERVER_URL', 'COMMENT_TWIKOO_ENV_ID', 'COMMENT_GISCUS_REPO', 'COMMENT_UTTERANCES_REPO', 'COMMENT_VALINE_APP_ID'].some(key => siteConfig(key))
  return <article className={styles.article}>
    <JournalLink href='/archive' className={styles.back}>�� �ص��ּ�</JournalLink>
    <header className={styles.articleHeader}><div className={styles.meta}><time>{dateText(post)}</time>{labels(post.category).map(cat => <span key={cat}>{cat}</span>)}</div><h1>{post.title}</h1></header>
    {lock ? <LockedArticle validPassword={validPassword} /> : <><div className={styles.notionBody}><NotionPage post={post} /></div><div className={styles.articleEnd}><span>�ǵ����</span><JournalLink href='/archive'>�ٷ�һƪ �J</JournalLink></div>{hasComments && <Comment frontMatter={post} />}</>}
  </article>
}

export function Layout404() {
  return <section className={styles.notFound}><p className={styles.eyebrow}>404</p><h1>��һҳû���š�</h1><JournalLink href='/'>����ҳ���� ��</JournalLink></section>
}

export function LayoutCategoryIndex({ categoryOptions = [] }) {
  return <section className={styles.listPage}><PageHeading title='����' /><div className={styles.filters}>{categoryOptions.map(item => <JournalLink key={item.name} href={`/category/${encodeURIComponent(item.name)}`}>{item.name}</JournalLink>)}</div></section>
}

export function LayoutTagIndex({ tagOptions = [] }) {
  return <section className={styles.listPage}><PageHeading title='��ǩ' /><div className={styles.filters}>{tagOptions.map(item => <JournalLink key={item.name} href={`/tag/${encodeURIComponent(item.name)}`}>{item.name}</JournalLink>)}</div></section>
}
