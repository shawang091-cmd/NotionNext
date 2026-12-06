import { useEffect, useState } from 'react'

export function useCompactHeader() {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      // Separate thresholds prevent the resizing header from flickering.
      setCompact(previous => window.scrollY > (previous ? 24 : 80))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.cancelAnimationFrame(frame)
    }
  }, [])
  return compact
}

export function usePageMotion(contentRef, router) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let currentUrl = router.asPath
    let pendingUrl = null
    let animation = null
    let frame = 0
    const stop = () => {
      window.cancelAnimationFrame(frame)
      animation?.cancel()
      animation = null
    }
    const start = url => {
      if (url.split('#')[0] === currentUrl.split('#')[0]) return
      pendingUrl = url
      stop()
      const content = contentRef.current
      if (!motion.matches && content?.animate) {
        // Keep the old page readable while the next page is being fetched.
        animation = content.animate([{ opacity: 1 }, { opacity: 0.68 }], {
          id: 'journal-page-leave', duration: 140, easing: 'ease-out', fill: 'forwards'
        })
      }
    }
    const complete = url => {
      currentUrl = url
      if (url !== pendingUrl) return
      pendingUrl = null
      stop()
      if (motion.matches) return
      frame = window.requestAnimationFrame(() => {
        animation = contentRef.current?.animate?.([
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { id: 'journal-page-enter', duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      })
    }
    const failed = (_error, url) => {
      if (url !== pendingUrl) return
      pendingUrl = null
      stop()
    }
    const preferenceChanged = () => { if (motion.matches) stop() }
    router.events.on('routeChangeStart', start)
    router.events.on('routeChangeComplete', complete)
    router.events.on('routeChangeError', failed)
    motion.addEventListener('change', preferenceChanged)
    return () => {
      stop()
      router.events.off('routeChangeStart', start)
      router.events.off('routeChangeComplete', complete)
      router.events.off('routeChangeError', failed)
      motion.removeEventListener('change', preferenceChanged)
    }
    // Subscribe once to the stable router event emitter, not each page's props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentRef, router.events])
}
