import { useEffect } from 'react'

/**
 * Marks `[data-reveal]` blocks as they first scroll into view, so CSS can raise them in.
 * The hiding class goes on <html> only once this runs, so prerendered pages and no-script visits show everything,
 * and reduced motion leaves the page as it is.
 */
export function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const root = document.documentElement
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        ;(entry.target as HTMLElement).dataset.inview = '1'
        io.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -12% 0px' })
    const blocks = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-inview])'))
    // Anything already on screen shows at once; only what is still below the fold waits.
    blocks.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.dataset.inview = '1'; else io.observe(el) })
    root.classList.add('reveal-on')
    return () => { io.disconnect(); root.classList.remove('reveal-on') }
  }, [])
}
