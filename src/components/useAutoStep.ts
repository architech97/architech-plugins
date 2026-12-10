import { useCallback, useEffect, useRef, useState } from 'react'

/** How long each dialog stays up when a display plays itself, in milliseconds. */
export const DIALOG_HOLD = 2600

/**
 * Lets a picture display play like a GIF: it steps on by itself only while it is on screen,
 * not pointed at or focused, and the page is not set to reduced motion. Stepping by hand stops
 * the playing for good, so a reader is never pulled away from the window they chose.
 * `whenVisible` is how much of the display must show before it plays (1 = all of it).
 * With `onHover`, pointing at it is what starts it (a card in a list); leaving returns it to the first picture.
 */
export function useAutoStep(count: number, { hold = DIALOG_HOLD, whenVisible = .35, enabled = true, onHover = false, initial = 0, autoStart = true } = {}) {
  const [index, setIndex] = useState(initial)
  const [seen, setSeen] = useState(false)
  const [held, setHeld] = useState(false)
  const [stopped, setStopped] = useState(!autoStart)
  const [still, setStill] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => { setStill(matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: whenVisible })
    io.observe(el)
    return () => io.disconnect()
  }, [whenVisible])

  const running = enabled && seen && (onHover ? held : !held) && !stopped && !still && count > 1
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), hold)
    return () => clearTimeout(id)
  }, [running, index, count, hold])

  /** Show picture `next`; `byHand` stops the playing. */
  const go = useCallback((next: number, byHand = true) => {
    if (byHand) setStopped(true)
    setIndex(((next % count) + count) % count)
  }, [count])
  /** Start again from the first picture, playing (for a new set of pictures). */
  const reset = useCallback(() => { setIndex(0); setStopped(false) }, [])

  const hover = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => { setHeld(false); if (onHover) setIndex(0) },
    onFocus: () => setHeld(true),
    onBlur: () => { setHeld(false); if (onHover) setIndex(0) },
  }
  return { index: Math.min(index, Math.max(count - 1, 0)), go, reset, running, ref, hover, hold }
}

/** Starts fetching a picture before it is due, so a change never shows an empty frame. */
export function prefetch(props: { src: string; srcSet?: string; sizes?: string }) {
  const img = new Image()
  if (props.srcSet) { img.srcset = props.srcSet; img.sizes = props.sizes ?? '' }
  img.src = props.src
}
