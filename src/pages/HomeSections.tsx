import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { PRODUCTS, REVIT_TOOLS, STATS, productBySlug } from '../data/catalog'
import { SUITES } from '../data/suites'
import { MailFallback } from '../components/mailFallback'
import { CONTACT } from '../data/contact'
import { DialogGallery } from '../components/DialogGallery'
import { dialogAlt, imageProps, leadShot, thumbProps } from '../components/dialogImage'
import { FEATURED_TOOLS } from '../data/featured'
import { MarkDrawing } from '../components/blueprint/Blueprint'
import { ConnectorFlow } from '../components/blueprint/ConnectorFlow'
import { useReveal } from '../components/blueprint/useReveal'

/** A floor plan that draws itself behind the live dialog. Decorative. */
function BlueprintLines() {
  return (
    <svg className="stage-blueprint" viewBox="0 0 1400 700" preserveAspectRatio="none" aria-hidden="true">
      <g className="bp-grid">
        <path d="M0 70h1400M0 630h1400M70 0v700M1330 0v700" />
      </g>
      <g className="bp-walls">
        <path pathLength={1} d="M24 110h1352v520H24zM24 330h150M24 480h120M120 110v220M1376 300h-150M1376 470h-110M1280 110v190M1230 470v160" />
        <path pathLength={1} d="M120 330a60 90 0 0 1 60 90M1280 300a60 90 0 0 0-60 90M24 660h1352M24 650v20M1376 650v20M0 110h14M0 630h14M1386 110h14M1386 630h14" />
      </g>
    </svg>
  )
}

/** One tool from each suite, stepped through its real windows. The stage shape is shared, so switching tools moves nothing. */
const STAGE_RATIO = 1400 / 900

function LiveStage() {
  const [selected, setSelected] = useState(0)
  const tool = FEATURED_TOOLS[selected]
  const product = productBySlug(tool.slug)!
  return (
    <div className="hero-stage">
      <BlueprintLines />
      <div className="hero-stage-bar">
        <div className="hero-stage-tabs" role="group" aria-label="Featured suite tools">
          {FEATURED_TOOLS.map(({ suite, title, slug }, index) => (
            <button type="button" key={slug} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <small>{suite}</small><strong>{title}</strong>
            </button>
          ))}
        </div>
        <p className="hero-stage-status">{product.dialogs.length} windows</p>
      </div>
      <div className="hero-stage-body" key={tool.slug}>
        <DialogGallery product={product} ratio={STAGE_RATIO} dark />
      </div>
      <div className="hero-stage-foot">
        <div aria-live="polite"><strong>{tool.task}</strong></div>
        <Link to={'/demos/' + tool.slug} className="stage-link">Open {tool.title} <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}

/** Group the real ribbon panels without changing the catalog or tool names. */
const RIBBON_GROUPS = {
  folio: [
    { name: 'Sheets', panels: ['Sheets', 'Publish', 'Schedules'] },
    { name: 'Views', panels: ['Views', 'View Templates'] },
    { name: 'Annotation', panels: ['Annotation'] },
    { name: 'Detailing', panels: ['Detailing'] },
  ],
  forge: [
    { name: 'Parameters', panels: ['Parameters'] },
    { name: 'Finishes', panels: ['Finishes'] },
    { name: 'Rooms & Scan to BIM', panels: ['Rooms', 'Scan to BIM'] },
  ],
  sentinel: [
    { name: 'Model health', panels: ['Model Health'] },
    { name: 'Standards', panels: ['Standards'] },
    { name: 'Clean up', panels: ['Clean Up'] },
    { name: 'Coordination', panels: ['Coordination', 'Links'] },
  ],
}
const RIBBON = (['folio', 'forge', 'sentinel'] as const).map((id) => {
  const suite = SUITES.find((s) => s.id === id)!
  const tools = REVIT_TOOLS.filter((t) => t.suite === id)
  const panels = [...new Set(tools.map((t) => t.panel))].map((panel) => ({ panel, tools: tools.filter((t) => t.panel === panel) }))
  const groups = RIBBON_GROUPS[id].map((group) => ({ ...group, panels: group.panels.map((name) => panels.find((p) => p.panel === name)!) }))
  return { suite, groups, count: STATS.suiteTools(id) }
})
const SUITE_TASKS: Record<string, string> = {
  folio: 'Views, sheets, annotation and publishing.',
  forge: 'Rooms, finishes, parameters and Scan-to-BIM.',
  sentinel: 'Warnings, BEP checks and model cleanup.',
}

/**
 * The three Revit suites as one panel: pick a suite, then a ribbon group; pointing at (or focusing) a tool shows
 * its real main window, its own one-line summary and how many windows it opens. Every link stays a real link.
 */
function Suites() {
  const [suiteIndex, setSuiteIndex] = useState(0)
  const [groupIndex, setGroupIndex] = useState(0)
  const { suite, groups, count } = RIBBON[suiteIndex]
  const tools = groups[groupIndex].panels.flatMap(({ tools }) => tools)
  const [toolSlug, setToolSlug] = useState(tools[0].slug)
  const tool = REVIT_TOOLS.find((t) => t.slug === toolSlug) ?? tools[0]
  const shot = leadShot(tool.dialogs) ?? tool.dialogs[0]
  const windows = new Set(tool.dialogs.map((d) => d.id)).size
  const pickSuite = (index: number) => {
    setSuiteIndex(index)
    setGroupIndex(0)
    setToolSlug(RIBBON[index].groups[0].panels[0].tools[0].slug)
  }
  const pickGroup = (index: number) => {
    setGroupIndex(index)
    setToolSlug(groups[index].panels[0].tools[0].slug)
  }
  return (
    <div className="explorer" style={{ '--suite': `var(--suite-${suite.id})` } as React.CSSProperties}>
      <div className="explorer-suites" role="group" aria-label="Suites">
        {RIBBON.map(({ suite: s, count: c }, index) => (
          <button type="button" key={s.id} aria-pressed={index === suiteIndex} onClick={() => pickSuite(index)} style={{ '--suite': `var(--suite-${s.id})` } as React.CSSProperties}>
            <strong>{s.name}</strong><span><b>{c}</b> add-ins</span><small>{SUITE_TASKS[s.id]}</small>
          </button>
        ))}
      </div>
      <div className="explorer-body">
        <div className="explorer-pick">
          <div className="explorer-groups" role="group" aria-label={suite.name + ' ribbon groups'}>
            {groups.map((group, index) => (
              <button type="button" key={group.name} aria-pressed={index === groupIndex} onClick={() => pickGroup(index)}>{group.name}</button>
            ))}
          </div>
          <ul className="explorer-tools" key={suite.id + groupIndex}>
            {tools.map((t, index) => (
              <li key={t.slug} style={{ '--i': index } as React.CSSProperties}>
                <Link to={'/plugins/' + t.slug} aria-current={t.slug === tool.slug ? 'true' : undefined}
                  onPointerEnter={() => setToolSlug(t.slug)} onFocus={() => setToolSlug(t.slug)}>{t.name}</Link>
              </li>
            ))}
          </ul>
          <Link className="suite-all" to={'/plugins?suite=' + suite.id}>All {count} {suite.short} add-ins</Link>
        </div>
        <figure className="explorer-preview" aria-live="polite">
          <div className="explorer-window-bar" aria-hidden="true"><span>{suite.name}</span><i>›</i><span>{tool.panel}</span><em>{windows} {windows === 1 ? 'window' : 'windows'}</em></div>
          <div className="explorer-shot" key={tool.slug}>
            <img {...imageProps(shot.dark, 900)} alt={dialogAlt(tool, shot)} decoding="async" />
          </div>
          <figcaption key={'c' + tool.slug}>
            <strong>{tool.name}</strong>
            <span>{tool.tagline}</span>
            <span className="explorer-links"><Link to={'/plugins/' + tool.slug}>Product page</Link>{tool.demo && <Link to={'/demos/' + tool.demo}>See its {windows} {windows === 1 ? 'window' : 'windows'}</Link>}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  )
}

// Two rows of real main windows drifting in opposite directions; each opens that tool's dialogs.
const wall = PRODUCTS.filter((p) => p.demo && p.dialogs[0].dark[1] >= 900).map((p) => ({ slug: p.demo!, name: p.name, image: p.dialogs[0].dark }))
const wallRows = [wall.filter((_, i) => i % 2 === 0).slice(0, 12), wall.filter((_, i) => i % 2 === 1).slice(0, 12)]

function DialogWall() {
  return (
    <section className="dialog-wall" aria-labelledby="dialog-wall-title">
      <div className="marquee">
        {wallRows.map((row, r) => (
          <div className={'marquee-row' + (r ? ' rev' : '')} key={r}>
            {[...row, ...row].map((item, i) => (
              <Link key={item.slug + i} to={'/demos/' + item.slug} aria-hidden={i >= row.length ? true : undefined} inert={i >= row.length ? true : undefined} tabIndex={i >= row.length ? -1 : undefined} aria-label={i < row.length ? item.name + ' dialogs' : undefined}>
                <img {...thumbProps(item.image)} alt="" loading="lazy" decoding="async" /><span>{item.name}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="wrap dialog-wall-head">
        <h2 id="dialog-wall-title">{STATS.dialogs} dialogs, as built</h2>
        <p>Most of the {STATS.revitTools} Revit add-ins open more than one window. Each picture is a Revit screenshot or the tool’s own window with sample data; pick one to see the rest.</p>
      </div>
    </section>
  )
}

const DESKTOP = [
  { slug: 'architech-i3d', kind: 'Desktop app', task: 'Turn a product photo into a sized, textured Revit family, on your own computer' },
  { slug: 'architech-assistant', kind: 'Desktop app', task: 'Ask about the open model, find the right tool and plan the change' },
  { slug: 'revit-mcp', name: 'ArchiTECH MCP Connector', kind: 'Revit, Rhino, SketchUp, AutoCAD, Blender', task: 'Connect Claude, Codex or Cursor to Revit, Rhino, SketchUp, AutoCAD and Blender, with every change shown first' },
].map((item) => {
  const product = productBySlug(item.slug)!
  // The first full window, not a cropped capture strip.
  const shot = product.dialogs.find((d) => d.dark[2] > 300) ?? product.dialogs[0]
  return { ...item, name: item.name ?? product.name, product, shot, count: new Set(product.dialogs.map((d) => d.id)).size }
})

export default function HomeSections() {
  const { hash } = useLocation()
  useReveal()
  useEffect(() => {
    if (!hash) return
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash])
  return (
    <>
      <section className="try" data-continuity-bg="paper-2" aria-labelledby="try-title">
        <div className="wrap-wide">
          <div className="split-head" data-reveal>
            <h2 id="try-title">Look inside one tool</h2>
            <p>Step through the real windows of one tool from each suite, exactly as they open in Revit.</p>
          </div>
          <div data-reveal><LiveStage /></div>
        </div>
      </section>

      <section className="suites" data-continuity-bg="paper" aria-labelledby="suites-title">
        <div className="wrap">
          <div className="split-head" data-reveal>
            <h2 id="suites-title">Three suites, one ribbon</h2>
            <p>{STATS.revitTools} Revit add-ins on one ribbon, in three suites: one for documents, one for the model and its data, one for checking it.</p>
          </div>
          <div data-reveal><Suites /></div>
        </div>
      </section>

      <div className="wall-band" data-continuity-bg="paper"><DialogWall /></div>

      <section className="home-desktop" data-continuity-bg="paper" aria-labelledby="home-desktop-title">
        <div className="wrap">
          <div className="split-head" data-reveal>
            <h2 id="home-desktop-title">AI and desktop apps</h2>
            <p>I3D turns a photo or a mesh into a Revit family, the Assistant answers questions about the open model and plans the change, and the MCP Connector lets AI apps such as Claude work in Revit, Rhino, SketchUp, AutoCAD and Blender, with every change shown to you first.</p>
          </div>
          <ConnectorFlow hostSlugs={new Set(PRODUCTS.map((p) => p.slug))} />
          <div className="home-desktop-grid">
            {DESKTOP.map((d) => (
              <article key={d.slug}>
                <img {...thumbProps(d.shot.dark)} alt={dialogAlt(d.product, d.shot)} loading="lazy" decoding="async" />
                <div><h3>{d.name}</h3><p className="product-kind">{d.kind}</p><p className="home-desktop-task">{d.task}</p>
                  <Link to={'/plugins/' + d.slug + '#try-demo'}>Try the demo</Link></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ah-contact" data-continuity-bg="paper">
        <MarkDrawing />
        <div className="wrap ah-contact-grid" data-reveal>
          <h2>An architect who can also build the tools</h2>
          <div>
            <p>If your team needs someone who designs, documents, models, renders and automates, I would like to hear from you.</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href={`mailto:${CONTACT.email}?subject=Project%20or%20role%20enquiry`}>Email me</a>
              <Link className="btn btn-ghost" to="/connect">Use the contact form</Link>
            </div>
            <MailFallback />
          </div>
        </div>
      </section>
    </>
  )
}
