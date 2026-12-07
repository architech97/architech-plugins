import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCTS, productBySlug } from '../data/catalog'
import { asset } from '../components/Brand'
import { dialogAlt, imageProps } from '../components/dialogImage'
import { ConnectorFlow } from '../components/blueprint/ConnectorFlow'
import { SUITE, SUITE_APPS, SUITE_COUNT, type SuiteApp } from '../data/suite'
import { CONTACT } from '../data/contact'

/**
 * The five things on this page, as a plain index under the hero. It is the page's own navigation.
 */
export const SHEET_INDEX = [
  { id: 'software', name: 'ArchiTECH Software' },
  { id: 'i3d', name: 'ArchiTECH I3D' },
  { id: 'mcp', name: 'ArchiTECH MCP' },
  { id: 'assistant', name: 'ArchiTECH Assistant' },
  { id: 'revit-addins', name: 'ArchiTECH Revit add-ins' },
] as const

export function SheetIndex({ notes }: { notes: Record<string, string> }) {
  return (
    <nav className="sheet-index" aria-label="On this page">
      <ol>
        {SHEET_INDEX.map((s) => (
          <li key={s.id}><a href={'#' + s.id}><span>{s.name}</span><i>{notes[s.id]}</i></a></li>
        ))}
      </ol>
    </nav>
  )
}

/** A section head: the title on the left, what it is and what to do on the right. */
export function SheetHead({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="sheet-head">
      <h2 id={id + '-title'}>{title}</h2>
      <div className="sheet-head-copy">{children}</div>
    </div>
  )
}

const CLIP_SIZE: Record<string, [number, number]> = {
  assistant: [1280, 1362], bim: [1280, 684], cad: [1280, 684], i3d: [1280, 1046], launcher: [1280, 672],
  'revit-sheet-export': [1280, 818], 'revit-sheet-manager': [1280, 856], sketch: [1280, 736],
}

/**
 * A short screen recording from my workstation: muted, looping, playing only while it is on screen.
 * Under reduced motion it stays on its poster frame with the player's controls.
 */
export function DemoClip({ name, label, caption, dir = 'media/clips/', size }: {
  name: string; label: string; caption?: ReactNode; dir?: string; size?: [number, number]
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { video.controls = true; return }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { video.preload = 'auto'; void video.play().catch(() => { video.controls = true }) }
      else video.pause()
    }, { threshold: .35 })
    io.observe(video)
    return () => io.disconnect()
  }, [])
  const [w, h] = size ?? CLIP_SIZE[name]
  return (
    <figure className="demo-clip">
      <video ref={ref} src={asset(dir + name + '.mp4')} poster={asset(dir + name + '-poster.webp')}
        width={w} height={h} muted loop playsInline preload="none" aria-label={label} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function shot(slug: string, state: string) {
  const product = productBySlug(slug)!
  const found = product.dialogs.find((d) => d.state === state) ?? product.dialogs[0]
  return { product, found }
}

function Shot({ slug, state, slot = 900, caption }: { slug: string; state: string; slot?: number; caption?: string }) {
  const { product, found } = shot(slug, state)
  return (
    <figure className="showcase-shot">
      <img {...imageProps(found.dark, slot)} alt={dialogAlt(product, found)} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Facts({ items }: { items: string[] }) {
  return <ul className="showcase-facts">{items.map((f) => <li key={f}>{f}</li>)}</ul>
}

function Actions({ slug, demo = true }: { slug: string; demo?: boolean }) {
  return (
    <div className="showcase-actions">
      {demo && <Link className="btn btn-primary" to={'/plugins/' + slug + '#try-demo'}>Try it in your browser</Link>}
      <Link className="home-secondary" to={'/plugins/' + slug}>Read how it works</Link>
    </div>
  )
}

export function McpShowcase() {
  return (
    <section className="showcase" id="mcp" data-continuity-bg="paper-2" aria-labelledby="mcp-title">
      <div className="wrap-wide">
        <SheetHead id="mcp" title="ArchiTECH MCP">
          <p>Connect Claude, Codex or Cursor to a live model in Revit, Rhino, SketchUp, AutoCAD or Blender. The AI app asks; you see each change before it runs; the result is read back from the model.</p>
          <Actions slug="revit-mcp" />
        </SheetHead>
        <ConnectorFlow hostSlugs={new Set(PRODUCTS.map((p) => p.slug))} />
        <div className="showcase-pair">
          <Shot slug="revit-mcp" state="Capabilities" caption="You choose, command by command, what AI apps may use." />
          <div className="showcase-side">
            <Shot slug="revit-mcp" state="Review reversible" slot={460} caption="A change waits here until you approve it." />
            <Facts items={[
              'Connects in about a minute to Claude Desktop, Claude Code, Codex, Cursor or any MCP client.',
              'Destructive changes are flagged separately and need their own approval.',
              'Every request and its result stays in the activity log.',
            ]} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function AssistantShowcase() {
  return (
    <section className="showcase" id="assistant" data-continuity-bg="paper" aria-labelledby="assistant-title">
      <div className="wrap-wide showcase-split">
        <SheetHead id="assistant" title="ArchiTECH Assistant">
          <p>A desktop chat that knows which Revit model is open. Ask a question, find the right tool, or plan a change step by step.</p>
          <dl className="showcase-modes">
            <div><dt>Ask</dt><dd>Questions about Revit and the project, with a local or server model.</dd></div>
            <div><dt>Search</dt><dd>Finds the right Revit operation among the Connector’s tools.</dd></div>
            <div><dt>Build</dt><dd>Plans the change and hands it to the Connector for your approval.</dd></div>
          </dl>
          <p className="showcase-note">The Assistant never writes to Revit itself. Every change goes through the MCP approvals.</p>
          <Actions slug="architech-assistant" />
        </SheetHead>
        <DemoClip name="assistant" label="Screen recording: the Assistant runs a read-only warnings audit on the open Revit model and lists the warnings by type" caption="Recorded in Revit 2024: a read-only warnings audit of the open model." />
      </div>
    </section>
  )
}

export function I3dShowcase() {
  return (
    <section className="showcase" id="i3d" data-continuity-bg="paper" aria-labelledby="i3d-title">
      <div className="wrap-wide">
        <SheetHead id="i3d" title="ArchiTECH I3D">
          <p>One product photo in, a sized and textured 3D model out, on your own computer. It goes into Revit as a native family, or out to CAD formats.</p>
          <Actions slug="architech-i3d" />
        </SheetHead>
        <DemoClip name="i3d" label="Screen recording: I3D takes the armchair model through size, engine and material, then shows it textured, in clay and in wireframe" caption="Recorded in I3D: the armchair sized to 900 mm, prepared, then checked textured, in clay and in wireframe." />
        <ol className="i3d-steps">
          <li><figure><img src={asset('media/i3d/project-1-source-720.webp')} width="720" height="372" alt="I3D's Source step with the product photo of an armchair" loading="lazy" decoding="async" /><figcaption><b>1</b>One product photo</figcaption></figure></li>
          <li><figure><img src={asset('media/i3d/project-2-size-720.webp')} width="720" height="372" alt="I3D's Asset step: the armchair as a grey mesh, scaled to 900 mm high" loading="lazy" decoding="async" /><figcaption><b>2</b>The shape, at its real size</figcaption></figure></li>
          <li><figure><img src={asset('media/i3d/project-4-material-720.webp')} width="720" height="372" alt="I3D's Material step: the armchair textured from the photo" loading="lazy" decoding="async" /><figcaption><b>3</b>Textured, ready for Revit</figcaption></figure></li>
        </ol>
      </div>
    </section>
  )
}

function SuiteEntry({ app }: { app: SuiteApp }) {
  return <>
    <img src={asset('media/suite/' + app.key + '.svg')} width="48" height="48" alt="" loading="lazy" />
    <span><b>{app.name}</b>{app.use}</span>
  </>
}

export function SoftwareShowcase() {
  const mail = `mailto:${CONTACT.email}?subject=ArchiTECH%20Software%20early%20access`
  const [pick, setPick] = useState('launcher')
  const viewer = useRef<HTMLDivElement>(null)
  const current = SUITE_APPS.find((a) => a.key === pick)!
  const choose = (app: SuiteApp) => {
    setPick(app.key)
    // On a narrow screen the player sits above the list: bring it back into view.
    const box = viewer.current?.getBoundingClientRect()
    if (box && (box.top < 0 || box.bottom > innerHeight)) {
      viewer.current!.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }
  return (
    <section className="showcase software" id="software" data-continuity-bg="paper-2" aria-labelledby="software-title">
      <div className="wrap-wide">
        <SheetHead id="software" title="ArchiTECH Software">
          <p>{SUITE_COUNT} Windows apps for the rest of an architect’s day: drafting and BIM, coordination, images, film, documents and accounts. One launcher installs, updates and opens them all.</p>
          <p className="showcase-note">Built on open-source projects, each credited inside its app. Private builds for now.</p>
          <div className="showcase-actions"><a className="btn btn-primary" href={mail}>Ask for early access</a></div>
        </SheetHead>
        <div className="suite-stage">
          <div className="suite-board">
            {SUITE.map((group) => (
              <section className="suite-group" key={group.title} aria-label={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.apps.map((app) => (
                    <li key={app.key}>
                      {app.teaser
                        ? <button type="button" aria-pressed={pick === app.key} aria-controls="suite-teaser" onClick={() => choose(app)}><SuiteEntry app={app} /></button>
                        : <div><SuiteEntry app={app} /></div>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="suite-viewer" id="suite-teaser" ref={viewer}>
            <DemoClip key={current.key} name={current.key} dir="media/suite/clips/" size={[1280, 800]}
              label={'Screen recording: ArchiTECH ' + current.name + ', ' + current.use.toLowerCase()}
              caption={<><b>{current.name}</b> {current.use}. Choose another app to see it.</>} />
          </div>
        </div>
      </div>
    </section>
  )
}
