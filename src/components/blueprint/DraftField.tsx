import { useEffect, useRef } from 'react'

/**
 * The hero's drafting field: a blueprint grid that answers the pointer like a CAD canvas.
 * The cursor is a crosshair that snaps to the 600 mm grid and reads out its position; dragging on an empty
 * part of the hero draws a wall with its length dimensioned, which fades after a few seconds.
 * Without a fine pointer (phones) or before the pointer arrives, walls are drafted on their own.
 * Decorative: it never takes focus, never blocks a link and holds still for reduced motion.
 */

const MINOR = 24 // px per 600 mm
const MAJOR = MINOR * 5
const MM_PER_PX = 600 / MINOR
const SNAP = 10 // px
const HOLD = 5200 // ms a finished wall stays
const FADE = 1600 // ms it takes to fade

type Pt = { x: number; y: number }
type Wall = { a: Pt; b: Pt; born: number; grow?: number }

const metres = (px: number) => (px * MM_PER_PX / 1000).toFixed(3)
const snapTo = (v: number) => Math.round(v / MINOR) * MINOR
const ortho = (a: Pt, b: Pt): Pt => {
  // Ortho lock within 8 degrees, the way a drafting tool would.
  const dx = b.x - a.x, dy = b.y - a.y
  const angle = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI) % 90
  if (angle < 8 || angle > 82) return Math.abs(dx) > Math.abs(dy) ? { x: b.x, y: a.y } : { x: a.x, y: b.y }
  return b
}

export function DraftField({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const css = getComputedStyle(document.documentElement)
    const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
    const BP = token('--bp', '#7b9be6'), HI = token('--bp-hi', '#a9c1f5'), INK = token('--ink', '#eef1f7')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(pointer: fine)').matches

    let w = 0, h = 0, dpr = 1, frame = 0
    let pointer: Pt | null = null
    let drag: Pt | null = null
    let walls: Wall[] = []
    let lastAuto = 0
    let seen = false

    const resize = () => {
      const r = host.getBoundingClientRect()
      dpr = Math.min(2, devicePixelRatio || 1)
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      queue()
    }

    const local = (e: PointerEvent): Pt => {
      const r = host.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const snapped = (p: Pt): Pt & { hit: boolean } => {
      const s = { x: snapTo(p.x), y: snapTo(p.y) }
      return Math.hypot(s.x - p.x, s.y - p.y) < SNAP ? { ...s, hit: true } : { ...p, hit: false }
    }

    const grid = () => {
      ctx.lineWidth = 1
      ctx.strokeStyle = BP
      ctx.globalAlpha = .07
      ctx.beginPath()
      for (let x = MINOR + .5; x < w; x += MINOR) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
      for (let y = MINOR + .5; y < h; y += MINOR) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
      ctx.stroke()
      ctx.globalAlpha = .16
      ctx.beginPath()
      for (let x = MAJOR + .5; x < w; x += MAJOR) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
      for (let y = MAJOR + .5; y < h; y += MAJOR) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
      ctx.stroke()
      // A brighter halo of grid round the pointer, like a lit drafting lamp.
      if (pointer && fine) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 220)
        g.addColorStop(0, BP + '30'); g.addColorStop(1, BP + '00')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(pointer.x - 220, pointer.y - 220, 440, 440)
      }
      ctx.globalAlpha = 1
    }

    const wall = (a: Pt, b: Pt, alpha: number, live: boolean) => {
      const len = Math.hypot(b.x - a.x, b.y - a.y)
      if (len < 2) return
      const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len
      const nx = -uy, ny = ux
      // The wall: a 200 mm double line with poché.
      const t = 200 / MM_PER_PX / 2
      ctx.globalAlpha = alpha
      ctx.fillStyle = BP + '2e'
      ctx.strokeStyle = live ? HI : BP
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(a.x + nx * t, a.y + ny * t); ctx.lineTo(b.x + nx * t, b.y + ny * t)
      ctx.lineTo(b.x - nx * t, b.y - ny * t); ctx.lineTo(a.x - nx * t, a.y - ny * t); ctx.closePath()
      ctx.fill(); ctx.stroke()
      // The dimension: extension lines, a dimension line with ticks, and the length in metres.
      const off = 26
      const da = { x: a.x + nx * off, y: a.y + ny * off }, db = { x: b.x + nx * off, y: b.y + ny * off }
      ctx.strokeStyle = HI
      ctx.lineWidth = .8
      ctx.beginPath()
      ctx.moveTo(a.x + nx * (t + 4), a.y + ny * (t + 4)); ctx.lineTo(da.x + nx * 6, da.y + ny * 6)
      ctx.moveTo(b.x + nx * (t + 4), b.y + ny * (t + 4)); ctx.lineTo(db.x + nx * 6, db.y + ny * 6)
      ctx.moveTo(da.x, da.y); ctx.lineTo(db.x, db.y)
      for (const p of [da, db]) { ctx.moveTo(p.x - (ux - nx) * 5, p.y - (uy - ny) * 5); ctx.lineTo(p.x + (ux - nx) * 5, p.y + (uy - ny) * 5) }
      ctx.stroke()
      if (len > 40) {
        let angle = Math.atan2(uy, ux)
        if (angle > Math.PI / 2 || angle < -Math.PI / 2) angle += Math.PI
        ctx.save()
        ctx.translate((da.x + db.x) / 2 + nx * 9, (da.y + db.y) / 2 + ny * 9)
        ctx.rotate(angle)
        ctx.fillStyle = INK
        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(metres(len), 0, 0)
        ctx.restore()
      }
      ctx.globalAlpha = 1
    }

    const cursor = (p: Pt) => {
      const s = snapped(p)
      ctx.strokeStyle = BP
      ctx.globalAlpha = .34
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, s.y + .5); ctx.lineTo(w, s.y + .5)
      ctx.moveTo(s.x + .5, 0); ctx.lineTo(s.x + .5, h)
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.strokeStyle = s.hit ? HI : BP
      ctx.lineWidth = 1.2
      ctx.strokeRect(s.x - 5.5, s.y - 5.5, 11, 11)
      if (s.hit) { ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, Math.PI * 2); ctx.fillStyle = HI; ctx.fill() }
      const label = `X ${metres(s.x)}  Y ${metres(h - s.y)}`
      ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace'
      const tw = ctx.measureText(label).width
      const lx = Math.min(s.x + 14, w - tw - 18), ly = s.y + 26 > h - 8 ? s.y - 20 : s.y + 22
      ctx.fillStyle = '#081129d9'
      ctx.fillRect(lx - 6, ly - 12, tw + 12, 19)
      ctx.strokeStyle = BP + '66'
      ctx.lineWidth = 1
      ctx.strokeRect(lx - 5.5, ly - 11.5, tw + 11, 18)
      ctx.fillStyle = HI
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(label, lx, ly + 2)
    }

    // A wall drafted by itself on open grid: never across the copy, the buttons or the pictures.
    const autoWall = (now: number) => {
      const origin = host.getBoundingClientRect()
      const keepClear = Array.from(host.querySelectorAll('h1, p, .hero-cta, figure'), (el) => {
        const r = el.getBoundingClientRect()
        return { l: r.left - origin.left - 28, t: r.top - origin.top - 40, r: r.right - origin.left + 28, b: r.bottom - origin.top + 40 }
      })
      const top = parseFloat(getComputedStyle(host).paddingTop) || 80
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const x0 = snapTo(w * (.04 + Math.random() * .92)), y0 = snapTo(top + Math.random() * (h - top - 30))
        const len = snapTo(MINOR * (4 + Math.random() * 9)) * (Math.random() < .5 ? -1 : 1)
        const b = Math.random() < .55 ? { x: x0 + len, y: y0 } : { x: x0, y: y0 + len }
        if (b.x < 20 || b.x > w - 20 || b.y < top || b.y > h - 20) continue
        const box = { l: Math.min(x0, b.x) - 30, t: Math.min(y0, b.y) - 30, r: Math.max(x0, b.x) + 30, b: Math.max(y0, b.y) + 30 }
        if (keepClear.some((k) => box.l < k.r && k.l < box.r && box.t < k.b && k.t < box.b)) continue
        walls.push({ a: { x: x0, y: y0 }, b, born: now, grow: 900 })
        return
      }
    }

    const render = (now: number) => {
      frame = 0
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      grid()
      if (!still && (!fine || !seen) && now - lastAuto > 2400) { lastAuto = now; autoWall(now) }
      walls = walls.filter((s) => now - s.born < HOLD + FADE)
      for (const s of walls) {
        const age = now - s.born
        const grow = s.grow ? Math.min(1, age / s.grow) : 1
        const e = 1 - (1 - grow) ** 3
        const b = { x: s.a.x + (s.b.x - s.a.x) * e, y: s.a.y + (s.b.y - s.a.y) * e }
        const alpha = age < HOLD ? 1 : 1 - (age - HOLD) / FADE
        wall(s.a, b, alpha * (s.grow ? (fine ? .8 : .5) : .95), false)
      }
      if (drag && pointer) wall(drag, ortho(drag, snapped(pointer)), 1, true)
      if (pointer && fine) cursor(pointer)
      if (walls.length || (!still && (!fine || !seen))) queue()
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(render) }

    const interactive = (e: Event) => (e.target as Element | null)?.closest('a, button, input, select, textarea, figure, [role="tab"]')
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      pointer = local(e)
      seen = true
      host.classList.toggle('drafting-over-ui', !!interactive(e))
      queue()
    }
    const leave = () => { pointer = null; drag = null; queue() }
    const down = (e: PointerEvent) => {
      if ((e.pointerType !== 'mouse' && e.pointerType !== 'pen') || e.button !== 0 || interactive(e)) return
      const p = snapped(local(e))
      drag = { x: p.x, y: p.y }
      e.preventDefault()
      queue()
    }
    const up = () => {
      if (drag && pointer) {
        const b = ortho(drag, snapped(pointer))
        if (Math.hypot(b.x - drag.x, b.y - drag.y) > 12) {
          walls.push({ a: drag, b, born: performance.now() })
          if (walls.length > 14) walls.shift()
          host.dataset.drafted = '1'
        }
      }
      drag = null
      queue()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(host)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointerdown', down)
    addEventListener('pointerup', up)
    // Pause the ambient drafting while the hero is off screen.
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) queue(); else { cancelAnimationFrame(frame); frame = 0 } })
    io.observe(host)
    resize()
    return () => {
      ro.disconnect(); io.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointerdown', down)
      removeEventListener('pointerup', up)
      cancelAnimationFrame(frame)
    }
  }, [hostRef])

  return <canvas ref={canvasRef} className="draft-field" aria-hidden="true" />
}
