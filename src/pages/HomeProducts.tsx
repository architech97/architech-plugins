import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCTS, productBySlug } from '../data/catalog'
import type { DialogShot } from '../data/types'
import { prefetch, useAutoStep } from '../components/useAutoStep'
import { StepTicks } from '../components/StepTicks'
import { asset } from '../components/Brand'
import { dialogAlt, imageProps } from '../components/dialogImage'
import { ConnectorFlow } from '../components/blueprint/ConnectorFlow'
import { InteractivePlatformPanel } from '../components/InteractivePlatformPanel'
import {
  PLATFORM_HUB_PREVIEW,
  programLine,
  SUITE,
  SUITE_COUNT,
  SUITE_DESKTOP_COUNT,
  SUITE_PILLARS,
  SUITE_PROGRAM_COUNT,
  SUITE_UPDATED,
  SUITE_WEB_COUNT,
  type SuiteApp,
  type SuitePillar,
  type SuiteProgram,
} from '../data/suite'
import { SuiteBlank } from '../components/SuiteBlank'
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
    <img src={asset('media/suite/' + app.logo + '.svg')} width="48" height="48" alt="" loading="lazy" />
    <span><b>{app.name}{app.kind === 'Web' && <i className="suite-kind">Web</i>}</b>{app.programs.length > 1 ? `${app.programs.length} programs in one app` : app.use}</span>
  </>
}

const TOUR_HOLD = 5000

const groupsForPillar = (p: SuitePillar) => SUITE.filter((g) => g.pillar === p)

function SuiteStagePanel({
  group,
  initialKey,
  manualStart,
  onCurrentChange,
  onOpenInteractiveLauncher,
}: {
  group: (typeof SUITE)[number]
  initialKey: string | null
  manualStart: boolean
  onCurrentChange: (key: string) => void
  onOpenInteractiveLauncher: () => void
}) {
  const activeTour = useMemo<SuiteProgram[]>(
    () => [PLATFORM_HUB_PREVIEW, ...group.apps.flatMap((app) => app.programs)],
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

  const choose = (program: SuiteProgram) => {
    const idx = activeTour.findIndex((item) => item.key === program.key)
    if (idx >= 0) tour.go(idx, true)
    const box = viewer.current?.getBoundingClientRect()
    if (box && (box.top < 0 || box.bottom > innerHeight)) {
      viewer.current!.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }
  }

  const captionHint = tour.running
    ? 'The slideshow steps through this category; choose a program to stay on it.'
    : 'Choose a program from the list, or step through the slideshow.'

  return (
    <div className="suite-stage">
      <div className="suite-board is-single">
        <section className="suite-group" aria-label={group.title}>
          <h3>{group.title} <i>{group.apps.length}</i></h3>
          <ul>
            {group.apps.map((app) => (
              <li key={app.key}>
                <button
                  type="button"
                  aria-pressed={app.programs.some((program) => program.key === current.key)}
                  aria-controls="suite-teaser"
                  onClick={() => choose(app.programs[0])}
                >
                  <SuiteEntry app={app} />
                </button>
                {app.programs.length > 1 && (
                  <div className="suite-parts" role="group" aria-label={`Programs in ${app.name}`}>
                    {app.programs.map((program) => (
                      <button
                        type="button"
                        key={program.key}
                        aria-pressed={current.key === program.key}
                        aria-controls="suite-teaser"
                        onClick={() => choose(program)}
                      >
                        {program.name}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="suite-viewer" id="suite-teaser" ref={(el) => { viewer.current = el; tour.ref.current = el }} {...tour.hover}>
        {current.noPicture ? (
          <figure className="demo-clip">
            <SuiteBlank program={current} />
            <figcaption><b>{current.name}</b> {programLine(current)} {captionHint}</figcaption>
          </figure>
        ) : (
          <DemoClip
            key={current.key}
            name={current.key}
            dir="media/suite/clips/"
            size={[1280, 800]}
            label={
              current.key === PLATFORM_HUB_PREVIEW.key
                ? 'The ArchiTECH Platform launcher, then one window after another from its apps'
                : `Pictures of ArchiTECH ${current.name}. ${programLine(current)}`
            }
            caption={<><b>{current.name}</b> {programLine(current)} {captionHint}</>}
          />
        )}
        <StepTicks count={activeTour.length} index={tour.index} running={tour.running} hold={tour.hold} />
        <div className="suite-viewer-bar" role="group" aria-label="Slideshow controls">
          <button type="button" onClick={() => tour.go(tour.index - 1, true)} aria-label="Previous program">‹ Prev</button>
          <span className="suite-pos">{tour.index + 1} / {activeTour.length}</span>
          <button type="button" onClick={() => tour.go(tour.index + 1, true)} aria-label="Next program">Next ›</button>
          <button
            type="button"
            aria-pressed={tour.running}
            onClick={() => (tour.running ? tour.go(tour.index, true) : tour.reset())}
          >
            {tour.running ? 'Pause slideshow' : 'Play slideshow'}
          </button>
          <button
            type="button"
            aria-pressed={current.key === PLATFORM_HUB_PREVIEW.key}
            onClick={() => tour.go(0, true)}
          >
            Tour of the apps
          </button>
          <button
            type="button"
            className="suite-open-hub"
            onClick={onOpenInteractiveLauncher}
          >
            Try the launcher
          </button>
        </div>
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
    const firstApp = firstGroup.apps[0]?.programs[0].key ?? null
    setStagePick((s) => ({
      key: next === 'AEC' ? null : firstApp,
      manual: false,
      seq: s.seq + 1,
    }))
  }

  const selectCategory = (title: string) => {
    setCategory(title)
    const group = pillarGroups.find((g) => g.title === title)
    const firstApp = group?.apps[0]?.programs[0].key ?? null
    setStagePick((s) => ({ key: firstApp, manual: false, seq: s.seq + 1 }))
  }

  const showPlatformReel = () => {
    if (pillar === 'All') {
      setPillar('AEC')
      setCategory(SUITE[0].title)
    }
    setStagePick((s) => ({ key: PLATFORM_HUB_PREVIEW.key, manual: true, seq: s.seq + 1 }))
  }

  const isAll = pillar === 'All'
  const showSubcats = !isAll && pillarGroups.length > 1

  return (
    <section className="showcase software" id="software" data-continuity-bg="paper-2" aria-labelledby="software-title">
      <div className="wrap-wide">
        <SheetHead id="software" title="ArchiTECH Platform">
          <p>{SUITE_COUNT} apps with {SUITE_PROGRAM_COUNT} programs inside, opened from one launcher: {SUITE_DESKTOP_COUNT} for Windows and {SUITE_WEB_COUNT} on the web. They cover BIM, CAD, structural engineering, 3D modelling, documents, creative media, finance and AI. Programs that belong together share one app.</p>
          <p className="showcase-note">Built on open-source projects, each credited inside its app. Choose a program to see its window, or select All {SUITE_COUNT} to try the launcher. Apps and versions as of {SUITE_UPDATED}.</p>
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
            onClick={showPlatformReel}
          >
            Tour of the apps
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
          <InteractivePlatformPanel />
        ) : (
          <SuiteStagePanel
            key={`${activeGroup.title}:${stagePick.seq}`}
            group={activeGroup}
            initialKey={stagePick.key}
            manualStart={stagePick.manual}
            onCurrentChange={setShownKey}
            onOpenInteractiveLauncher={() => selectPillar('All')}
          />
        )}
      </div>
    </section>
  )
}
