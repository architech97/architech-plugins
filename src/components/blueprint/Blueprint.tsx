import { useEffect, useRef } from 'react'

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

export interface TitleBlockCount { value: number; label: string }

/**
 * The cover sheet's title block: the project, the counts in the set, who drew it and the sheet number.
 * It stands where a landing page would put a row of big numbers. Every count comes from the catalogue data.
 */
export function TitleBlock({ counts }: { counts: TitleBlockCount[] }) {
  return (
    <dl className="title-block">
      <div className="tb-project"><dt>Project</dt><dd>ArchiTECH Automation</dd></div>
      {counts.map((item) => (
        <div className="tb-n" key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
      ))}
      <div className="tb-by"><dt>Designed and built by</dt><dd>Navneet Singh, architect, New Delhi</dd></div>
      <div className="tb-sheet"><dt>Sheet</dt><dd>A-000</dd></div>
    </dl>
  )
}
