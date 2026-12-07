import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { REVIT_TOOLS, STATS } from '../data/catalog'
import { SUITES } from '../data/suites'
import type { DialogShot } from '../data/types'
import { dialogAlt, imageProps } from '../components/dialogImage'
import { SheetHead } from './HomeProducts'
import './ribbon.css'

/** Panels in the order they sit on each ribbon tab. A panel missing here still shows, at the end. */
const PANEL_ORDER: Record<string, string[]> = {
  folio: ['Sheets', 'Publish', 'Schedules', 'Views', 'View Templates', 'Annotation', 'Detailing'],
  forge: ['Parameters', 'Finishes', 'Rooms', 'Scan to BIM'],
  sentinel: ['Model Health', 'Standards', 'Clean Up', 'Coordination', 'Links'],
}

const TABS = (['folio', 'forge', 'sentinel'] as const).map((id) => {
  const tools = REVIT_TOOLS.filter((t) => t.suite === id && t.dialogs.length)
  const order = PANEL_ORDER[id]
  const names = [...new Set(tools.map((t) => t.panel))]
    .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
  return { suite: SUITES.find((s) => s.id === id)!, panels: names.map((name) => ({ name, tools: tools.filter((t) => t.panel === name) })) }
})

/** Every distinct picture a button opens, in the order the tool shows them. */
const framesOf = (dialogs: readonly DialogShot[]) => [...new Map(dialogs.map((d) => [d.dark[0], d])).values()]

const HOLD = 2600

/**
 * A button's dialogs as a loop: one window after another, like a recording of clicking through it.
 * It runs only while on screen and not pointed at; under reduced motion it waits for the arrows.
 */
function DialogLoop({ tool }: { tool: (typeof REVIT_TOOLS)[number] }) {
  const frames = useMemo(() => framesOf(tool.dialogs), [tool])
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const [seen, setSeen] = useState(false)
  const [still, setStill] = useState(false)
  const ref = useRef<HTMLElement>(null)

  useEffect(() => { setAt(0) }, [tool])
  useEffect(() => { setStill(matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // Fetch the next window before it is due, so the change never shows an empty plate.
  useEffect(() => {
    const next = frames[(at + 1) % frames.length]
    if (next) { const img = new Image(); const p = imageProps(next.dark, 900); if ('srcSet' in p) { img.srcset = p.srcSet!; img.sizes = p.sizes! } img.src = p.src }
  }, [at, frames])
  const running = seen && !held && !still && frames.length > 1
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((i) => (i + 1) % frames.length), HOLD)
    return () => clearTimeout(id)
  }, [running, at, frames.length])

  const frame = frames[at] ?? frames[0]
  const step = (d: number) => setAt((i) => (i + d + frames.length) % frames.length)
  return (
    <figure className="rb-loop" ref={ref} data-running={running || undefined} style={{ '--hold': HOLD + 'ms' } as React.CSSProperties}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="rb-plate">
        <img key={frame.dark[0]} {...imageProps(frame.dark, 900)} alt={dialogAlt(tool, frame)} decoding="async" />
      </div>
      <ol className="rb-ticks" aria-hidden="true">
        {frames.map((f, i) => <li key={f.dark[0]} data-state={i < at ? 'done' : i === at ? 'now' : undefined} />)}
      </ol>
      <figcaption>
        <span className="rb-title" aria-live="polite"><b>{tool.name}</b>{frame.title.replace(/^ArchiTECH\s*[—-]\s*/, '')}{frame.state !== frame.title && frame.state !== 'Main window' ? ' · ' + frame.state : ''}</span>
        {frames.length > 1 && (
          <span className="rb-step">
            <button type="button" onClick={() => step(-1)} aria-label="Previous window">‹</button>
            <span>{at + 1} / {frames.length}</span>
            <button type="button" onClick={() => step(1)} aria-label="Next window">›</button>
          </span>
        )}
        <Link to={'/plugins/' + tool.slug}>About this tool</Link>
      </figcaption>
    </figure>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rb-row" role="group" aria-label={label}>
      <span className="rb-label">{label}</span>
      <div className="rb-options">{children}</div>
    </div>
  )
}

export function RevitAddins() {
  const [tabAt, setTabAt] = useState(0)
  const [panelAt, setPanelAt] = useState(0)
  const [toolAt, setToolAt] = useState(0)
  const tab = TABS[tabAt]
  const panel = tab.panels[panelAt] ?? tab.panels[0]
  const tool = panel.tools[toolAt] ?? panel.tools[0]
  return (
    <section className="ribbon-pick" id="revit-addins" data-continuity-bg="paper-2" aria-labelledby="revit-addins-title">
      <div className="wrap-wide">
        <SheetHead id="revit-addins" title="ArchiTECH Revit add-ins">
          <p>{STATS.revitTools} add-ins on three Revit ribbon tabs. Pick a tab, a panel and a button to watch the windows it opens.</p>
          <div className="showcase-actions"><Link className="home-secondary" to="/plugins">Browse the catalogue</Link></div>
        </SheetHead>
        <div className="rb">
          <div className="rb-table">
            <Row label="Tab">
              {TABS.map((t, i) => (
                <button type="button" key={t.suite.id} aria-pressed={i === tabAt} onClick={() => { setTabAt(i); setPanelAt(0); setToolAt(0) }}>
                  {t.suite.name}
                </button>
              ))}
            </Row>
            <Row label="Panel">
              {tab.panels.map((p, i) => (
                <button type="button" key={p.name} aria-pressed={p === panel} onClick={() => { setPanelAt(i); setToolAt(0) }}>{p.name}</button>
              ))}
            </Row>
            <Row label="Button">
              {panel.tools.map((t, i) => (
                <button type="button" key={t.slug} aria-pressed={t === tool} onClick={() => setToolAt(i)}>{t.name}</button>
              ))}
            </Row>
          </div>
          <DialogLoop tool={tool} />
        </div>
      </div>
    </section>
  )
}
