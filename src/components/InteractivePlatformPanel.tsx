import { useEffect, useMemo, useRef, useState } from 'react'
import { asset } from './Brand'
import { SuiteBlank } from './SuiteBlank'
import {
  PLATFORM_HUB_PREVIEW,
  programLine,
  SUITE,
  SUITE_APPS,
  SUITE_COUNT,
  SUITE_DESKTOP_COUNT,
  SUITE_PILLARS,
  SUITE_PROGRAM_COUNT,
  SUITE_PROGRAMS,
  SUITE_UPDATED,
  SUITE_WEB_COUNT,
  type SuiteApp,
  type SuitePillar,
  type SuiteProgram,
} from '../data/suite'

const QUICK_KEYS = ['bim', 'cad', 'canvas', 'sculta', 'pdf'] as const

const PILLAR_ACCENT: Record<SuitePillar, string> = {
  AEC: '#6E94F2',
  '3D': '#FF8663',
  Docs: '#4FD1A0',
  Creative: '#AE92FF',
  Finance: '#34D399',
  'AI & System': '#818CF8',
}

function LiveClip({
  clipKey,
  label,
}: {
  clipKey: string
  label: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.controls = true
      return
    }
    video.currentTime = 0
    void video.play().catch(() => {
      video.controls = true
    })
  }, [clipKey])

  return (
    <video
      key={clipKey}
      ref={ref}
      src={asset(`media/suite/clips/${clipKey}.mp4`)}
      poster={asset(`media/suite/clips/${clipKey}-poster.webp`)}
      width={1280}
      height={800}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-label={label}
    />
  )
}

export function InteractivePlatformPanel({
  initialLaunchKey = null,
}: {
  initialLaunchKey?: string | null
}) {
  const [activePillar, setActivePillar] = useState<'All' | SuitePillar>('All')
  const [activeCategory, setActiveCategory] = useState<string>('All Applications')
  const [query, setQuery] = useState('')
  const [launchedKey, setLaunchedKey] = useState<string | null>(initialLaunchKey)
  const [autoSlide, setAutoSlide] = useState(false)

  const ownerMap = useMemo(() => {
    const map = new Map<string, { title: string; pillar: SuitePillar; app: SuiteApp; program: SuiteProgram }>()
    for (const g of SUITE) {
      for (const app of g.apps) {
        for (const program of app.programs) map.set(program.key, { title: g.title, pillar: g.pillar, app, program })
      }
    }
    return map
  }, [])

  const quickApps = useMemo(
    () => QUICK_KEYS.map((k) => SUITE_APPS.find((a) => a.key === k)).filter((a): a is SuiteApp => Boolean(a)),
    [],
  )

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SUITE.map((g) => {
      if (activePillar !== 'All' && g.pillar !== activePillar) return null
      if (activeCategory !== 'All Applications' && g.title !== activeCategory) return null
      const apps = q
        ? g.apps.filter(
            (a) =>
              a.name.toLowerCase().includes(q) ||
              a.use.toLowerCase().includes(q) ||
              a.programs.some((p) => p.name.toLowerCase().includes(q) || p.use.toLowerCase().includes(q)) ||
              g.title.toLowerCase().includes(q) ||
              g.pillar.toLowerCase().includes(q),
          )
        : g.apps
      if (!apps.length) return null
      return { ...g, apps }
    }).filter((g): g is (typeof SUITE)[number] => Boolean(g))
  }, [activePillar, activeCategory, query])

  const filteredFlat = useMemo(
    () => filteredGroups.flatMap((g) => g.apps),
    [filteredGroups],
  )

  const cycleList = useMemo(
    () => (filteredFlat.length ? filteredFlat.flatMap((a) => a.programs) : SUITE_PROGRAMS),
    [filteredFlat],
  )

  useEffect(() => {
    if (!launchedKey) return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setLaunchedKey(null)
        setAutoSlide(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [launchedKey])

  useEffect(() => {
    if (!launchedKey || !autoSlide || launchedKey === PLATFORM_HUB_PREVIEW.key) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      setLaunchedKey((prev) => {
        if (!prev || prev === PLATFORM_HUB_PREVIEW.key) return prev
        const idx = cycleList.findIndex((a) => a.key === prev)
        const next = cycleList[(idx + 1 + cycleList.length) % cycleList.length]
        return next ? next.key : prev
      })
    }, 5200)
    return () => window.clearInterval(id)
  }, [launchedKey, autoSlide, cycleList])

  const stepApp = (delta: number) => {
    if (!launchedKey || launchedKey === PLATFORM_HUB_PREVIEW.key) {
      const first = cycleList[0]
      if (first) setLaunchedKey(first.key)
      return
    }
    const idx = cycleList.findIndex((a) => a.key === launchedKey)
    const next = cycleList[((idx >= 0 ? idx : 0) + delta + cycleList.length) % cycleList.length]
    if (next) setLaunchedKey(next.key)
  }

  const launchedInfo = launchedKey && launchedKey !== PLATFORM_HUB_PREVIEW.key
    ? ownerMap.get(launchedKey)
    : null
  const isShowreel = launchedKey === PLATFORM_HUB_PREVIEW.key
  const activeIdx = launchedInfo ? cycleList.findIndex((a) => a.key === launchedInfo.program.key) : -1

  return (
    <div className="pl-shell" aria-label="Interactive ArchiTECH Platform launcher">
      <div className="pl-titlebar">
        <div className="pl-brand">
          <img src={asset('media/suite/platform.svg')} width="28" height="28" alt="" />
          <div>
            <strong>ArchiTECH <span>Platform</span></strong>
            <small>{SUITE_COUNT} apps · {SUITE_PROGRAM_COUNT} programs · {SUITE_DESKTOP_COUNT} for Windows · {SUITE_WEB_COUNT} on the web</small>
          </div>
        </div>
        <div className="pl-titlebar-actions">
          {launchedKey ? (
            <button
              type="button"
              className="pl-btn-back"
              onClick={() => { setLaunchedKey(null); setAutoSlide(false) }}
            >
              ← Back to ArchiTECH Platform
            </button>
          ) : (
            <button
              type="button"
              className="pl-btn-reel"
              onClick={() => { setLaunchedKey(PLATFORM_HUB_PREVIEW.key); setAutoSlide(false) }}
            >
              Tour of the apps
            </button>
          )}
        </div>
      </div>

      {launchedKey ? (
        <div className="pl-runner">
          <div className="pl-runner-bar">
            <div className="pl-runner-id">
              <img
                src={asset(`media/suite/${isShowreel ? 'platform' : launchedInfo!.program.logo}.svg`)}
                width="26"
                height="26"
                alt=""
              />
              <div>
                <strong>{isShowreel ? 'ArchiTECH Platform' : `ArchiTECH ${launchedInfo!.program.name}`}</strong>
                <span>{isShowreel ? 'The launcher, then one window after another' : `${launchedInfo!.pillar} · ${launchedInfo!.title}`}</span>
              </div>
            </div>
            <div className="pl-runner-controls">
              {!isShowreel && (
                <>
                  <button type="button" onClick={() => stepApp(-1)} aria-label="Previous program">‹ Prev</button>
                  <span className="pl-runner-pos">{activeIdx >= 0 ? `${activeIdx + 1} / ${cycleList.length}` : ''}</span>
                  <button type="button" onClick={() => stepApp(1)} aria-label="Next program">Next ›</button>
                  <button
                    type="button"
                    aria-pressed={autoSlide}
                    onClick={() => setAutoSlide((v) => !v)}
                  >
                    {autoSlide ? 'Pause slideshow' : 'Play slideshow'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setLaunchedKey(PLATFORM_HUB_PREVIEW.key); setAutoSlide(false) }}
                  >
                    Tour of the apps
                  </button>
                </>
              )}
              {isShowreel && (
                <button
                  type="button"
                  onClick={() => {
                    const first = cycleList[0]
                    if (first) {
                      setLaunchedKey(first.key)
                      setAutoSlide(true)
                    }
                  }}
                >
                  Play slideshow
                </button>
              )}
            </div>
          </div>

          <div className="pl-runner-stage">
            {!isShowreel && launchedInfo!.program.noPicture ? (
              <SuiteBlank program={launchedInfo!.program} />
            ) : (
              <LiveClip
                clipKey={isShowreel ? 'platform' : launchedInfo!.program.key}
                label={
                  isShowreel
                    ? 'The ArchiTECH Platform launcher, then one window after another from its apps'
                    : `Pictures of ArchiTECH ${launchedInfo!.program.name}. ${programLine(launchedInfo!.program)}`
                }
              />
            )}
          </div>

          <div className="pl-runner-foot">
            <p>
              <b>{isShowreel ? 'ArchiTECH Platform' : `ArchiTECH ${launchedInfo!.program.name}`}</b>{' '}
              {programLine(isShowreel ? PLATFORM_HUB_PREVIEW : launchedInfo!.program)}
            </p>
            <button
              type="button"
              className="pl-btn-back-inline"
              onClick={() => { setLaunchedKey(null); setAutoSlide(false) }}
            >
              ← Back to launcher ({SUITE_COUNT} apps)
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="pl-command">
            <div className="pl-pillars" role="group" aria-label="Filter interactive launcher by pillar">
              <button
                type="button"
                aria-pressed={activePillar === 'All' && activeCategory === 'All Applications'}
                onClick={() => { setActivePillar('All'); setActiveCategory('All Applications') }}
              >
                All
              </button>
              {SUITE_PILLARS.map((p) => (
                <button
                  type="button"
                  key={p}
                  aria-pressed={activePillar === p && activeCategory === 'All Applications'}
                  style={activePillar === p ? { '--pl-acc': PILLAR_ACCENT[p] } as React.CSSProperties : undefined}
                  onClick={() => { setActivePillar(p); setActiveCategory('All Applications') }}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="pl-search">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${SUITE_PROGRAM_COUNT} programs…`}
                aria-label="Search ArchiTECH Platform programs"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear launcher search">×</button>
              )}
            </div>
          </div>

          <div className="pl-body">
            <aside className="pl-rail" aria-label="Workflow categories">
              <button
                type="button"
                className="pl-rail-item"
                aria-pressed={activePillar === 'All' && activeCategory === 'All Applications'}
                onClick={() => { setActivePillar('All'); setActiveCategory('All Applications') }}
              >
                <span className="pl-dot" style={{ background: '#6E94F2' }} aria-hidden="true" />
                <span>All apps</span>
                <i>{SUITE_COUNT}</i>
              </button>
              {SUITE.map((g) => (
                <button
                  type="button"
                  key={g.title}
                  className="pl-rail-item"
                  aria-pressed={activeCategory === g.title}
                  onClick={() => { setActivePillar('All'); setActiveCategory(g.title) }}
                >
                  <span className="pl-dot" style={{ background: PILLAR_ACCENT[g.pillar] }} aria-hidden="true" />
                  <span>{g.title}</span>
                  <i>{g.apps.length}</i>
                </button>
              ))}
            </aside>

            <div className="pl-canvas">
              <div className="pl-quick">
                <span className="pl-quick-label">Quick start</span>
                <div className="pl-quick-chips">
                  {quickApps.map((app) => (
                    <button
                      type="button"
                      key={app.key}
                      onClick={() => { setLaunchedKey(app.programs[0].key); setAutoSlide(false) }}
                    >
                      <img src={asset(`media/suite/${app.logo}.svg`)} width="18" height="18" alt="" />
                      {app.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="is-reel"
                    onClick={() => {
                      const first = cycleList[0]
                      if (first) {
                        setLaunchedKey(first.key)
                        setAutoSlide(true)
                      }
                    }}
                  >
                    Play slideshow
                  </button>
                </div>
                <span className="pl-quick-count">{filteredFlat.length} of {SUITE_COUNT} apps</span>
              </div>

              {filteredGroups.length === 0 ? (
                <div className="pl-empty">
                  <p>No program matches “{query.trim()}”.</p>
                  <button type="button" onClick={() => { setQuery(''); setActivePillar('All'); setActiveCategory('All Applications') }}>
                    Reset search and filters
                  </button>
                </div>
              ) : (
                <div className="pl-groups">
                  {filteredGroups.map((g) => (
                    <section className="pl-group" key={g.title} aria-label={g.title}>
                      <h4 className="pl-group-head">
                        <span className="pl-dot" style={{ background: PILLAR_ACCENT[g.pillar] }} aria-hidden="true" />
                        {g.title} <i>({g.apps.length})</i>
                      </h4>
                      <div className="pl-grid">
                        {g.apps.map((app) => (
                          <article
                            className="pl-card"
                            key={app.key}
                            style={{ '--pl-acc': PILLAR_ACCENT[g.pillar] } as React.CSSProperties}
                          >
                            <div className="pl-card-top">
                              <img src={asset(`media/suite/${app.logo}.svg`)} width="38" height="38" alt="" loading="lazy" />
                              <div className="pl-card-meta">
                                <strong>{app.name}</strong>
                                <div className="pl-badges">
                                  <span className="pl-badge">{app.kind === 'Web' ? 'Web' : g.pillar}</span>
                                  {app.programs.length > 1 && <span className="pl-badge is-dual">{app.programs.length} programs</span>}
                                </div>
                              </div>
                            </div>
                            <p className="pl-card-use">{app.use}</p>
                            <div className="pl-launches">
                              {app.programs.map((program) => (
                                <button
                                  type="button"
                                  key={program.key}
                                  className="pl-launch"
                                  aria-label={`Show ArchiTECH ${program.name}`}
                                  onClick={() => { setLaunchedKey(program.key); setAutoSlide(false) }}
                                >
                                  {app.programs.length > 1 ? program.name : 'Open'}
                                </button>
                              ))}
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pl-statusbar">
            <span>Choose <b>Open</b> or a program name to see its window here. This page shows pictures; the apps themselves run on Windows.</span>
            <span>Apps and versions as of {SUITE_UPDATED}</span>
          </div>
        </>
      )}
    </div>
  )
}
