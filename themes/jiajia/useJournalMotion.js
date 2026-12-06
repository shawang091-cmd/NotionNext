import { useEffect, useState } from 'react'

export function useCompactHeader(headerRef, router) {
  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 640px), (hover: none) and (pointer: coarse) and (max-width: 1100px)')
    let frame = 0
    let lastY = window.scrollY
    let travel = 0
    const reset = () => {
      lastY = window.scrollY
      travel = 0
      setHidden(false)
    }
    const update = () => {
      frame = 0
      // Clamp Safari's elastic overscroll so a bounce is not a direction change.
      const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const y = Math.max(0, Math.min(window.scrollY, end))
      const delta = y - lastY
      lastY = y
      // Separate thresholds prevent the resizing header from flickering.
      setCompact(previous => y > (previous ? 24 : 80))
      if (!mobile.matches || y <= 80 || headerRef.current?.querySelector(':focus-visible')) {
        travel = 0
        setHidden(false)
        return
      }
      if (!delta) return
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0
      travel += delta
      // Ignore tiny finger movements; reveal promptly when reading back up.
      if (Math.abs(travel) >= 10) {
        setHidden(travel > 0 && y > 160)
        travel = 0
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    mobile.addEventListener('change', reset)
    const header = headerRef.current
    header?.addEventListener('focusin', reset)
    router.events.on('routeChangeComplete', reset)
    router.events.on('routeChangeError', reset)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.cancelAnimationFrame(frame)
      mobile.removeEventListener('change', reset)
      header?.removeEventListener('focusin', reset)
      router.events.off('routeChangeComplete', reset)
      router.events.off('routeChangeError', reset)
    }
  }, [headerRef, router.events])
  return { compact, hidden }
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
