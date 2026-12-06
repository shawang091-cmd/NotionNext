import { useEffect, useRef, useState } from 'react'
import { JournalLink, PageHeading } from './index'
import styles from './journal.module.css'

export default function Photos({ photos = [] }) {
  const [album, setAlbum] = useState('全部')
  const [active, setActive] = useState(null)
  const dialog = useRef(null)
  const albums = [...new Set(photos.map(photo => photo.album))]
  const visible = album === '全部' ? photos : photos.filter(photo => photo.album === album)
  const photo = active === null ? null : visible[active]
  const opened = Boolean(photo)

  useEffect(() => {
    const element = dialog.current
    if (!opened) {
      element?.close()
      return
    }
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [opened])

  const move = amount => setActive(index => (index + amount + visible.length) % visible.length)
  return <section className={styles.photoPage}>
    <PageHeading title='相册' subtitle='有些时候，一张照片就够了。' />
    {!photos.length ? <div className={styles.photoEmpty}><svg viewBox='0 0 64 48' fill='none' aria-hidden='true'><rect x='2' y='2' width='60' height='44' stroke='currentColor' strokeWidth='1.3'/><circle cx='45' cy='14' r='5' fill='var(--yellow)'/><path d='m8 38 14-18 14 15 8-9 13 12' stroke='currentColor' strokeWidth='1.3'/></svg><h2>照片慢慢攒。</h2><p>第一张，还没放上来。</p></div> : <>
      {albums.length > 1 && <div className={styles.filters} aria-label='按相册筛选'>{['全部', ...albums].map(name => <button key={name} aria-pressed={album === name} onClick={() => { setActive(null); setAlbum(name) }}>{name}</button>)}</div>}
      <div className={styles.photoGrid}>{visible.map((item, index) => <figure key={item.id} className={styles.photoCard}><button type='button' className={styles.photoButton} aria-label={`放大照片：${item.caption || item.album + '，第 ' + (index + 1) + ' 张'}`} onClick={() => setActive(index)}><img src={item.src} alt={item.caption || item.album} loading='lazy' decoding='async' /></button><figcaption>{item.caption || item.date}<JournalLink href={item.href}>{item.album} ↗</JournalLink></figcaption></figure>)}</div>
    </>}
    <dialog ref={dialog} className={styles.lightbox} aria-label='照片查看器' onCancel={() => setActive(null)} onClose={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null) }} onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); move(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) } }}>
      {photo && <><div className={styles.lightboxTop}><span>{active + 1} / {visible.length}</span><button onClick={() => setActive(null)} aria-label='关闭照片'>关闭 ×</button></div><img className={styles.lightboxImage} src={photo.src} alt={photo.caption || photo.album} /><div className={styles.lightboxBottom}><button onClick={() => move(-1)} disabled={visible.length < 2} aria-label='上一张照片'>←</button><p className={styles.lightboxCaption}>{photo.caption || photo.album}</p><button onClick={() => move(1)} disabled={visible.length < 2} aria-label='下一张照片'>→</button></div></>}
    </dialog>
  </section>
}
