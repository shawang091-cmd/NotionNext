import { useMemo, useState } from 'react'
import { groupByYear, journalDate, journalLabels, journalPosts, timelinePosition } from '@/lib/jiajia/journal.mjs'
import { JournalLink, PageHeading } from './index'
import styles from './journal.module.css'

export default function Timeline({ posts = [] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [year, setYear] = useState('')
  const entries = useMemo(() => journalPosts(posts), [posts])
  const categories = [...new Set(entries.flatMap(post => journalLabels(post.category)))]
  const years = [...new Set(entries.map(post => journalDate(post).slice(0, 4) || '未标日期'))]
  const term = query.trim().toLocaleLowerCase()
  const filtered = entries.filter(post => (!category || journalLabels(post.category).includes(category)) &&
    (!year || (journalDate(post).slice(0, 4) || '未标日期') === year) &&
    `${post.title} ${post.summary || ''} ${journalLabels(post.tags).join(' ')} ${journalLabels(post.category).join(' ')}`.toLocaleLowerCase().includes(term))
  return <section className={styles.timelinePage}>
    <PageHeading title='时间线' subtitle='从近到远，一页页往回翻。' eyebrow='苦涩的沙 · 记录' />
    <div className={styles.archiveTools}>
      <label className={styles.search}><span>找一篇手记</span><input type='search' placeholder='搜标题、摘要或标签' value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label className={styles.yearSelect}><span>按年份</span><select value={year} onChange={e => setYear(e.target.value)}><option value=''>全部年份</option>{years.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>
    {categories.length > 0 && <div className={styles.filters} aria-label='按分类筛选'>{['', ...categories].map(value => <button key={value} type='button' aria-pressed={category === value} onClick={() => setCategory(value)}>{value || '全部'}</button>)}</div>}
    <p className={styles.resultCount} aria-live='polite'>共 {filtered.length} 篇手记</p>
    <div key={`${query}-${category}-${year}`} className={styles.sectionEnter}>
      {groupByYear(filtered).map(group => <section key={group.year} className={styles.timelineYear} aria-label={`${group.year}的手记`}>
        <div className={styles.yearHeading}><h2>{group.year}</h2><span>{group.entries.length} 篇</span></div>
        <ol className={styles.timeline}>
          {group.entries.map((post, index) => {
            const desktop = timelinePosition(index, 4)
            const tablet = timelinePosition(index, 2)
            const date = journalDate(post)
            return <li key={post.id} className={styles.timelineItem} style={{ '--column': desktop.column, '--row': desktop.row, '--tablet-column': tablet.column, '--tablet-row': tablet.row }}>
              <span className={styles.timelineNumber} aria-hidden='true'>{String(index + 1).padStart(2, '0')}</span>
              {index < group.entries.length - 1 && (index + 1) % 4 === 0 && <span className={styles.timelineTurn} data-side={desktop.reverse ? 'left' : 'right'} aria-hidden='true' />}
              {index < group.entries.length - 1 && (index + 1) % 2 === 0 && <span className={styles.timelineTurnTablet} data-side={tablet.reverse ? 'left' : 'right'} aria-hidden='true' />}
              <JournalLink href={post.href} className={styles.timelineEntry}>
                <div className={styles.timelineCover}>{post.pageCoverThumbnail ? <img src={post.pageCoverThumbnail} alt='' loading='lazy' decoding='async' /> : <div className={styles.timelineBlank} aria-hidden='true'><span>{date ? date.slice(5).replace('-', ' / ') : '手记'}</span><i /></div>}</div>
                <div className={styles.timelineText}><div className={styles.meta}>{date ? <time dateTime={date}>{date.replaceAll('-', '.')}</time> : <span>未标日期</span>}<span>{journalLabels(post.category)[0] || '手记'}</span></div><h3>{post.title}</h3>{post.summary && <p className={styles.summary}>{post.summary}</p>}<span className={styles.timelineRead}>翻开这页 <span aria-hidden='true'>↗</span></span></div>
              </JournalLink>
            </li>
          })}
        </ol>
      </section>)}
    </div>
    {!filtered.length && <div className={styles.collectionEmpty}><span aria-hidden='true'>—</span><h2>{entries.length ? '没有找到这篇手记。' : '日子还长，慢慢记。'}</h2><p>{entries.length ? '换个关键词，或看看其他年份。' : '这里会按时间收好写过的每一篇。'}</p>{entries.length > 0 && <button type='button' onClick={() => { setQuery(''); setCategory(''); setYear('') }}>查看全部手记</button>}</div>}
    {filtered.length > 0 && <p className={styles.timelineEnd}>暂时记到这里。</p>}
  </section>
}
