import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { REVIT_TOOLS, STATS } from '../data/catalog'
import { SUITES } from '../data/suites'
import type { DialogShot } from '../data/types'
import { dialogAlt, imageProps } from '../components/dialogImage'
import { SheetHead } from './HomeProducts'
import { prefetch, useAutoStep } from '../components/useAutoStep'
import { StepTicks } from '../components/StepTicks'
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

/** The window's own name, without the brand prefix or a repeat of the tool's name. */
function windowLabel(tool: string, frame: DialogShot) {
  const title = frame.title.replace(/^ArchiTECH\s*[—-]\s*/, '')
  const state = frame.state !== frame.title && frame.state !== 'Main window' ? frame.state : ''
  if (title === tool) return state || 'Main window'
  return state ? title + ' · ' + state : title
}

/**
 * A button's dialogs as a loop: one window after another, like a recording of clicking through it.
 * Picking another button starts its loop from the first window.
 */
function DialogLoop({ tool }: { tool: (typeof REVIT_TOOLS)[number] }) {
  const frames = useMemo(() => framesOf(tool.dialogs), [tool])
  const { index: at, go, reset, running, ref, hover, hold } = useAutoStep(frames.length)
  useEffect(() => { reset() }, [tool, reset])
  useEffect(() => { const next = frames[(at + 1) % frames.length]; if (next) prefetch(imageProps(next.dark, 900)) }, [at, frames])
  const frame = frames[at] ?? frames[0]
  return (
    <figure className="rb-loop" ref={ref as React.RefObject<HTMLElement>} {...hover}>
      <div className="rb-plate">
        <img key={frame.dark[0]} className="step-fade" {...imageProps(frame.dark, 900)} alt={dialogAlt(tool, frame)} decoding="async" />
      </div>
      <StepTicks count={frames.length} index={at} running={running} hold={hold} />
      <figcaption>
        <span className="rb-title" aria-live="polite"><b>{tool.name}</b>{windowLabel(tool.name, frame)}</span>
        {frames.length > 1 && (
          <span className="rb-step">
            <button type="button" onClick={() => go(at - 1)} aria-label="Previous window">‹</button>
            <span>{at + 1} / {frames.length}</span>
            <button type="button" onClick={() => go(at + 1)} aria-label="Next window">›</button>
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
