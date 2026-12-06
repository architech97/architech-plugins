import { useEffect, useRef } from 'react'
import { CountUp } from '../motion'

/**
 * The ArchiTECH mark, drawn as a construction drawing: its own outline and blade (the paths of the
 * official lockup), with the construction arc, the base line and two dimensions. It draws itself once, when it
 * first scrolls into view.
 */
export function MarkDrawing() {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      svg.dataset.drawn = '1'
      io.disconnect()
    }, { threshold: .3 })
    io.observe(svg)
    return () => io.disconnect()
  }, [])
  return (
    <svg className="mark-drawing" viewBox="-14 -4 132 112" aria-hidden="true" ref={ref}>
      <g className="md-construct">
        <circle pathLength={1} cx="8" cy="87.3" r="86.14" />
        <path pathLength={1} d="M-14 87.3H118M51.06 -4V100" />
      </g>
      <path className="md-outline" pathLength={1} d="M8 87.3 L51.06 12.70 A86.14 86.14 0 0 1 94.14 87.3 A140 140 0 0 0 64 28.17 L53.96 28.17 L24.03 80.01 L28.24 87.3 Z" />
      <path className="md-blade" pathLength={1} d="M46.50 48.18 L94.14 87.30 L40.94 57.82 Z" />
      <g className="md-dim">
        <path pathLength={1} d="M8 92V101M94.14 92V101M8 98H94.14M6 100L10 96M92.14 100L96.14 96" />
        <text x="51.07" y="105.6">86 140</text>
        <path pathLength={1} d="M100 12.7H110M100 87.3H110M106 12.7V87.3M104 14.7L108 10.7M104 89.3L108 85.3" />
        <text x="112" y="52" transform="rotate(90 112 52)">74 600</text>
      </g>
    </svg>
  )
}

export interface SpecItem { value: number; label: string }

/** The catalogue in numbers, set out as one chain of dimensions. Every value comes from the catalogue data. */
export function SpecChain({ items }: { items: SpecItem[] }) {
  return (
    <dl className="spec-chain" data-reveal>
      {items.map((item, index) => (
        <div className="spec-seg" key={item.label} style={{ '--i': index } as React.CSSProperties}>
          <dt>{item.label}</dt>
          <dd><CountUp to={item.value} /></dd>
          <span className="spec-dim" aria-hidden="true" />
        </div>
      ))}
    </dl>
  )
}
