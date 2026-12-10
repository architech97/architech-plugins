import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCTS, productBySlug } from '../data/catalog'
import type { DialogShot } from '../data/types'
import { prefetch, useAutoStep } from '../components/useAutoStep'
import { StepTicks } from '../components/StepTicks'
import { asset } from '../components/Brand'
import { dialogAlt, imageProps } from '../components/dialogImage'
import { ConnectorFlow } from '../components/blueprint/ConnectorFlow'
import {
  PLATFORM_HUB_PREVIEW,
  SUITE,
  SUITE_COUNT,
  SUITE_DESKTOP_COUNT,
  SUITE_PILLARS,
  SUITE_WEB_COUNT,
  type SuiteApp,
  type SuitePillar,
} from '../data/suite'
import { CONTACT } from '../data/contact'

/**
 * The five things on this page, as a plain index under the hero. It is the page's own navigation.
 */
export const SHEET_INDEX = [
  { id: 'software', name: 'ArchiTECH Platform' },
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

/**
 * Some of one product's windows as a loop, starting at `from`. `pick` chooses which windows join it
 * (the full windows, say, or only the approval prompts).
 */
function Shot({ slug, from, pick = () => true, slot = 900, caption }: {
  slug: string; from: string; pick?: (shot: DialogShot) => boolean; slot?: number; caption?: string
}) {
  const product = productBySlug(slug)!
  const chosen = product.dialogs.filter(pick)
  const start = Math.max(0, chosen.findIndex((d) => d.state === from))
  const frames = [...chosen.slice(start), ...chosen.slice(0, start)]
  const { index, running, ref, hover, hold } = useAutoStep(frames.length)
  useEffect(() => { const next = frames[(index + 1) % frames.length]; if (next) prefetch(imageProps(next.dark, slot)) }, [index, frames, slot])
  const found = frames[index]
  return (
    <figure className="showcase-shot" ref={ref as React.RefObject<HTMLElement>} {...hover}>
      <div className="showcase-plate" style={{ aspectRatio: `${Math.max(...frames.map((f) => f.dark[1]))} / ${Math.max(...frames.map((f) => f.dark[2]))}` }}>
        <img key={found.dark[0]} className="step-fade" {...imageProps(found.dark, slot)} alt={dialogAlt(product, found)} loading="lazy" decoding="async" />
      </div>
      <StepTicks count={frames.length} index={index} running={running} hold={hold} />
      <figcaption><b>{found.state}</b>{caption && <> {caption}</>}</figcaption>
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
          <Shot slug="revit-mcp" from="Capabilities" pick={(d) => d.dark[1] >= 900} caption="The Connector’s own windows: you choose, command by command, what AI apps may use." />
          <div className="showcase-side">
            <Shot slug="revit-mcp" from="Review reversible" pick={(d) => d.dark[1] < 600} slot={460} caption="A change waits here until you approve it." />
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
    <span><b>{app.name}{app.kind === 'Web' && <i className="suite-kind">Web</i>}</b>{app.use}</span>
  </>
}

const TOUR_HOLD = 5000

const groupsForPillar = (p: SuitePillar) => SUITE.filter((g) => g.pillar === p)
const previewAppsOf = (apps: readonly SuiteApp[]) => apps.filter((a) => a.teaser || a.still)

function SuiteStagePanel({
  group,
  initialKey,
  manualStart,
  onCurrentChange,
}: {
  group: (typeof SUITE)[number]
  initialKey: string | null
  manualStart: boolean
  onCurrentChange: (key: string) => void
}) {
  const activeTour = useMemo<SuiteApp[]>(
    () => [PLATFORM_HUB_PREVIEW, ...previewAppsOf(group.apps)],
    [group],
  )
  const initialIndex = useMemo(() => {
    if (!initialKey) return 0
    const idx = activeTour.findIndex((item) => item.key === initialKey)
    return idx >= 0 ? idx : 0
  }, [activeTour, initialKey])

  const tour = useAutoStep(activeTour.length, {
    hold: TOUR_HOLD,
    whenVisible: .3,
    initial: initialIndex,
    autoStart: !manualStart,
  })
  const viewer = useRef<HTMLDivElement>(null)
  const current = activeTour[tour.index] ?? PLATFORM_HUB_PREVIEW

  useEffect(() => {
    onCurrentChange(current.key)
  }, [current.key, onCurrentChange])

  const choose = (app: SuiteApp) => {
    const idx = activeTour.findIndex((item) => item.key === app.key)
    if (idx >= 0) tour.go(idx, true)
    const box = viewer.current?.getBoundingClientRect()
    if (box && (box.top < 0 || box.bottom > innerHeight)) {
      viewer.current!.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }
  }

  const captionHint = activeTour.length > 1
    ? (tour.running ? 'Each highlighted app plays in turn; choose one to stay on it.' : 'Choose another app to see it.')
    : 'All apps in this category launch directly from ArchiTECH Platform.'

  return (
    <div className="suite-stage">
      <div className="suite-board is-single">
        <section className="suite-group" aria-label={group.title}>
          <h3>{group.title} <i>{group.apps.length}</i></h3>
          <ul>
            {group.apps.map((app) => (
              <li key={app.key}>
                {(app.teaser || app.still)
                  ? <button type="button" aria-pressed={current.key === app.key} aria-controls="suite-teaser" onClick={() => choose(app)}><SuiteEntry app={app} /></button>
                  : <div><SuiteEntry app={app} /></div>}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="suite-viewer" id="suite-teaser" ref={(el) => { viewer.current = el; tour.ref.current = el }} {...tour.hover}>
        {current.still ? (
          <figure className="demo-clip suite-still">
            <img
              key={current.key}
              src={asset('media/suite/' + current.still)}
              width={current.stillSize?.[0] ?? 1280}
              height={current.stillSize?.[1] ?? 800}
              alt={'ArchiTECH ' + current.name + ' workstation window: ' + current.use}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <b>{current.name}</b> {current.use}. {captionHint}
            </figcaption>
          </figure>
        ) : (
          <DemoClip key={current.key} name={current.key} dir="media/suite/clips/" size={[1280, 800]}
            label={'Screen recording: ArchiTECH ' + current.name + ', ' + current.use.toLowerCase()}
            caption={<><b>{current.name}</b> {current.use}. {captionHint}</>} />
        )}
        {activeTour.length > 1 && (
          <StepTicks count={activeTour.length} index={tour.index} running={tour.running} hold={tour.hold} />
        )}
      </div>
    </div>
  )
}

export function SoftwareShowcase() {
  const mail = `mailto:${CONTACT.email}?subject=ArchiTECH%20Platform%20enquiry`
  const [pillar, setPillar] = useState<'All' | SuitePillar>('AEC')
  const [category, setCategory] = useState<string>(SUITE[0].title)
  const [stagePick, setStagePick] = useState<{ key: string | null; manual: boolean; seq: number }>({
    key: null,
    manual: false,
    seq: 0,
  })
  const [shownKey, setShownKey] = useState<string>(PLATFORM_HUB_PREVIEW.key)

  const pillarGroups = useMemo(
    () => (pillar === 'All' ? SUITE : groupsForPillar(pillar)),
    [pillar],
  )
  const activeGroup = useMemo(
    () => pillarGroups.find((g) => g.title === category) ?? pillarGroups[0],
    [pillarGroups, category],
  )

  const selectPillar = (next: 'All' | SuitePillar) => {
    setPillar(next)
    if (next === 'All') return
    const firstGroup = groupsForPillar(next)[0]
    setCategory(firstGroup.title)
    const firstPreview = previewAppsOf(firstGroup.apps)[0]?.key ?? null
    setStagePick((s) => ({
      key: next === 'AEC' ? null : firstPreview,
      manual: false,
      seq: s.seq + 1,
    }))
  }

  const selectCategory = (title: string) => {
    setCategory(title)
    const group = pillarGroups.find((g) => g.title === title)
    const firstPreview = group ? (previewAppsOf(group.apps)[0]?.key ?? null) : null
    setStagePick((s) => ({ key: firstPreview, manual: false, seq: s.seq + 1 }))
  }

  const showPlatformHub = () => {
    if (pillar === 'All') {
      setPillar('AEC')
      setCategory(SUITE[0].title)
    }
    setStagePick((s) => ({ key: PLATFORM_HUB_PREVIEW.key, manual: true, seq: s.seq + 1 }))
  }

  const pickFromAll = (app: SuiteApp) => {
    const owner = SUITE.find((g) => g.apps.some((a) => a.key === app.key))
    if (!owner) return
    setPillar(owner.pillar)
    setCategory(owner.title)
    setStagePick((s) => ({ key: app.key, manual: true, seq: s.seq + 1 }))
  }

  const isAll = pillar === 'All'
  const showSubcats = !isAll && pillarGroups.length > 1

  return (
    <section className="showcase software" id="software" data-continuity-bg="paper-2" aria-labelledby="software-title">
      <div className="wrap-wide">
        <SheetHead id="software" title="ArchiTECH Platform">
          <p>{SUITE_COUNT} applications — {SUITE_DESKTOP_COUNT} Windows desktop apps and {SUITE_WEB_COUNT} web tools — unified under one native Rust launcher across BIM, CAD, structural engineering, 3D modelling, documents, creative media, finance and AI.</p>
          <p className="showcase-note">Built on open-source projects, each credited inside its app. Private desktop builds for now.</p>
          <div className="showcase-actions"><a className="btn btn-primary" href={mail}>Write about the platform</a></div>
        </SheetHead>

        <div className="suite-pillars" role="group" aria-label="Filter ArchiTECH Platform by discipline">
          {SUITE_PILLARS.map((p) => {
            const count = SUITE.filter((g) => g.pillar === p).reduce((n, g) => n + g.apps.length, 0)
            return (
              <button type="button" key={p} aria-pressed={pillar === p} onClick={() => selectPillar(p)}>
                {p} <i>{count}</i>
              </button>
            )
          })}
          <button type="button" aria-pressed={isAll} onClick={() => selectPillar('All')}>
            All <i>{SUITE_COUNT}</i>
          </button>
          <button
            type="button"
            className="suite-hub-btn"
            aria-pressed={!isAll && shownKey === PLATFORM_HUB_PREVIEW.key}
            aria-controls="suite-teaser"
            onClick={showPlatformHub}
          >
            Platform launcher view
          </button>
        </div>

        {showSubcats && (
          <div className="suite-subcats" role="group" aria-label={`Filter ${pillar} categories`}>
            {pillarGroups.map((g) => (
              <button
                type="button"
                key={g.title}
                aria-pressed={activeGroup.title === g.title}
                onClick={() => selectCategory(g.title)}
              >
                {g.title} <i>{g.apps.length}</i>
              </button>
            ))}
          </div>
        )}

        {isAll ? (
          <div className="suite-all-view">
            <p className="suite-all-hint">All {SUITE_COUNT} applications across {SUITE.length} categories. Select any discipline above for side-by-side previews, or click a highlighted app below.</p>
            <div className="suite-board is-all">
              {SUITE.map((group) => (
                <section className="suite-group" key={group.title} aria-label={group.title}>
                  <h3>{group.title} <i>{group.apps.length}</i></h3>
                  <ul>
                    {group.apps.map((app) => (
                      <li key={app.key}>
                        {(app.teaser || app.still)
                          ? <button type="button" onClick={() => pickFromAll(app)}><SuiteEntry app={app} /></button>
                          : <div><SuiteEntry app={app} /></div>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        ) : (
          <SuiteStagePanel
            key={`${activeGroup.title}:${stagePick.seq}`}
            group={activeGroup}
            initialKey={stagePick.key}
            manualStart={stagePick.manual}
            onCurrentChange={setShownKey}
          />
        )}
      </div>
    </section>
  )
}
