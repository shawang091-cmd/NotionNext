import { useEffect, useMemo, useRef, useState } from 'react'
import { groupPhotoAlbums } from '@/lib/jiajia/journal.mjs'
import { JournalLink, PageHeading } from './index'
import styles from './journal.module.css'

function PhotoImage({ photo }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span className={styles.photoUnavailable}>这张照片暂时没加载出来<br />点开再看看</span> : <img src={photo.src} alt={photo.caption || photo.album} loading='lazy' decoding='async' onError={() => setFailed(true)} />
}

function AlbumGroup({ album, onOpen }) {
  const [limit, setLimit] = useState(24)
  return <section className={styles.albumGroup} aria-label={album.title}>
    <header className={styles.albumHeading}><div><span className={styles.sectionLabel}>相册</span><h2>{album.title}</h2></div><span>{album.photos.length} 张照片</span>{album.href && <JournalLink href={album.href}>翻开这本 ↗</JournalLink>}</header>
    {album.photos.length ? <><div className={styles.photoGrid}>{album.photos.slice(0, limit).map(item => <figure key={item.id} className={styles.photoCard}><button type='button' className={styles.photoButton} aria-label={`放大照片：${item.caption || item.album}`} onClick={() => onOpen(item.id)}><PhotoImage photo={item} /><span className={styles.photoEnlarge} aria-hidden='true'>查看大图 ↗</span></button><figcaption><span>{item.caption || item.album}</span>{item.date && <time dateTime={item.date}>{item.date.replaceAll('-', '.')}</time>}</figcaption></figure>)}</div>{album.photos.length > limit && <button type='button' className={styles.loadMore} onClick={() => setLimit(value => value + 24)}>再看一些 · 还有 {album.photos.length - limit} 张</button>}</> : <p className={styles.empty}>这本相册还没有放入照片。</p>}
  </section>
}

function PhotoViewer({ photo, index, total, onMove, onClose }) {
  const dialog = useRef(null)
  const gesture = useRef(null)
  const drag = useRef(null)
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [failed, setFailed] = useState(false)
  const reset = () => { setScale(1); setRotation(0); setPan({ x: 0, y: 0 }); drag.current = null }
  useEffect(() => { reset(); setFailed(false) }, [photo.id])
  useEffect(() => {
    const element = dialog.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [])
  const zoom = amount => {
    setScale(value => Math.max(1, Math.min(3, Math.round((value + amount) * 10) / 10)))
    setPan({ x: 0, y: 0 })
  }
  return <dialog ref={dialog} className={styles.lightbox} aria-label='照片查看器' onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }} onKeyDown={event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); onMove(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); onMove(-1) }
  }}>
    <div className={styles.lightboxTop}><span aria-live='polite'>{index + 1} / {total} · {photo.album}</span><button type='button' onClick={onClose} aria-label='关闭照片' autoFocus>关闭 ×</button></div>
    <div className={styles.lightboxViewport} data-zoomed={scale > 1 ? 'true' : undefined}
      onPointerDown={event => { if (scale <= 1) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX - pan.x, y: event.clientY - pan.y } }}
      onPointerMove={event => { if (drag.current) setPan({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y }) }}
      onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
      onTouchStart={event => { gesture.current = scale === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null }}
      onTouchEnd={event => { if (!gesture.current || scale > 1) return; const dx = event.changedTouches[0].clientX - gesture.current.x; const dy = event.changedTouches[0].clientY - gesture.current.y; gesture.current = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onMove(dx < 0 ? 1 : -1) }}>
      {failed ? <p className={styles.photoUnavailable}>照片暂时没加载出来。<a href={photo.src} target='_blank' rel='noreferrer'>打开原图 ↗</a></p> : <img className={styles.lightboxImage} src={photo.src} alt={photo.caption || photo.album} draggable='false' onError={() => setFailed(true)} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale}) rotate(${rotation}deg)` }} />}
    </div>
    <div className={styles.photoTools} aria-label='照片工具'><button type='button' onClick={() => zoom(-0.5)} disabled={scale <= 1} aria-label='缩小照片'>−</button><span>{Math.round(scale * 100)}%</span><button type='button' onClick={() => zoom(0.5)} disabled={scale >= 3} aria-label='放大照片'>＋</button><button type='button' onClick={() => setRotation(value => value + 90)} aria-label='旋转照片'>旋转 ↻</button><button type='button' onClick={reset}>还原</button></div>
    <div className={styles.lightboxBottom}><button type='button' onClick={() => onMove(-1)} disabled={total < 2} aria-label='上一张照片'>←</button><div className={styles.lightboxCaption} aria-live='polite'><p>{photo.caption || photo.album}</p>{photo.date && <time dateTime={photo.date}>{photo.date.replaceAll('-', '.')}</time>}</div><button type='button' onClick={() => onMove(1)} disabled={total < 2} aria-label='下一张照片'>→</button></div>
  </dialog>
}

export default function Photos({ photos = [], albums = [] }) {
  const [selected, setSelected] = useState('')
  const [activeId, setActiveId] = useState(null)
  const groups = useMemo(() => groupPhotoAlbums(photos, albums), [photos, albums])
  const visibleGroups = selected ? groups.filter(group => group.id === selected) : groups
  const visiblePhotos = visibleGroups.flatMap(group => group.photos)
  const index = visiblePhotos.findIndex(photo => photo.id === activeId)
  const active = visiblePhotos[index]
  const move = amount => { if (visiblePhotos.length > 1) setActiveId(visiblePhotos[(index + amount + visiblePhotos.length) % visiblePhotos.length].id) }
  return <section className={styles.photoPage}>
    <PageHeading title='相册' subtitle='有些时候，一张照片就够了。' eyebrow='苦涩的沙 · 照片' />
    <div className={styles.albumIntro}><span>{groups.length} 本相册</span><span>{photos.length} 张照片</span><span className={styles.albumIntroNote}>把照片也留在这里。</span></div>
    <div className={styles.albumFilters} aria-label='选择相册'><button type='button' aria-pressed={!selected} onClick={() => { setActiveId(null); setSelected('') }}>全部<span>{photos.length}</span></button>{groups.map(group => <button type='button' key={group.id} aria-pressed={selected === group.id} onClick={() => { setActiveId(null); setSelected(group.id) }}>{group.title}<span>{group.photos.length}</span></button>)}</div>
    {!groups.length ? <div className={styles.photoEmpty}><svg viewBox='0 0 64 48' fill='none' aria-hidden='true'><rect x='2' y='2' width='60' height='44' stroke='currentColor' strokeWidth='1.3'/><circle cx='45' cy='14' r='5' fill='var(--yellow)'/><path d='m8 38 14-18 14 15 8-9 13 12' stroke='currentColor' strokeWidth='1.3'/></svg><h2>照片慢慢攒。</h2><p>第一张，还没放上来。</p></div> : <div key={selected} className={styles.sectionEnter}>{visibleGroups.map(group => <AlbumGroup key={group.id} album={group} onOpen={setActiveId} />)}</div>}
    {active && <PhotoViewer photo={active} index={index} total={visiblePhotos.length} onMove={move} onClose={() => setActiveId(null)} />}
  </section>
}

