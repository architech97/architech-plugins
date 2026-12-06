import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * How the MCP Connector works, as one moving diagram: a request leaves an AI app, reaches the connector,
 * stops at the preview you approve, then runs in the design app. Pointing at (or focusing) a design app
 * follows its route; otherwise the routes take turns. Under reduced motion the routes hold still.
 * The names are the ones the product copy uses; nothing here claims more than the product page.
 *
 * The same diagram is drawn twice: across for wide screens, top to bottom for phones (CSS shows one).
 */
const AI_APPS = ['Claude', 'Codex', 'Cursor']
const HOSTS = [
  { name: 'Revit', slug: 'revit-mcp' },
  { name: 'Rhino', slug: 'rhino-mcp' },
  { name: 'SketchUp', slug: 'sketchup-mcp' },
  { name: 'AutoCAD', slug: 'autocad-mcp' },
  { name: 'Blender', slug: 'blender-mcp' },
]

interface Box { x: number; y: number; w: number; h: number; r: number }
interface Layout {
  id: string
  w: number
  h: number
  ai: (i: number) => Box
  inPath: (i: number) => string
  hub: Box
  link: string
  gate: { x: number; y: number; r: number }
  label: { x: number; y: number }
  host: (i: number) => Box
  outPath: (i: number) => string
}

const WIDE: Layout = (() => {
  const aiY = (i: number) => 110 + i * 80
  const hostY = (i: number) => 50 + i * 70
  const gate = { x: 580, y: 190, r: 46 }
  return {
    id: 'wide', w: 960, h: 380,
    ai: (i) => ({ x: 40, y: aiY(i) - 22, w: 138, h: 44, r: 22 }),
    inPath: (i) => `M178 ${aiY(i)} C 280 ${aiY(i)}, 300 190, 326 190`,
    hub: { x: 326, y: 144, w: 148, h: 92, r: 6 },
    link: `M474 190H${gate.x - gate.r}`,
    gate,
    label: { x: gate.x, y: gate.y + 72 },
    host: (i) => ({ x: 782, y: hostY(i) - 22, w: 138, h: 44, r: 4 }),
    outPath: (i) => `M${gate.x + gate.r} ${gate.y} C 690 ${gate.y}, 700 ${hostY(i)}, 782 ${hostY(i)}`,
  }
})()

const TALL: Layout = (() => {
  const aiX = (i: number) => 64 + i * 116
  const hostY = (i: number) => 446 + i * 50
  const gate = { x: 112, y: 314, r: 40 }
  return {
    id: 'tall', w: 360, h: 680,
    ai: (i) => ({ x: aiX(i) - 52, y: 24, w: 104, h: 40, r: 20 }),
    inPath: (i) => `M${aiX(i)} 64 C ${aiX(i)} 110, ${gate.x} 105, ${gate.x} 150`,
    hub: { x: gate.x - 72, y: 150, w: 144, h: 82, r: 6 },
    link: `M${gate.x} 232V${gate.y - gate.r}`,
    gate,
    label: { x: 250, y: gate.y + 5 },
    host: (i) => ({ x: 170, y: hostY(i) - 20, w: 160, h: 40, r: 4 }),
    // One trunk down the left, each wire turning right into its design app.
    outPath: (i) => `M${gate.x} ${gate.y + gate.r} V${hostY(i) - 24} Q${gate.x} ${hostY(i)} ${gate.x + 24} ${hostY(i)} H170`,
  }
})()

function FlowGraph({ g, route, still }: { g: Layout; route: number; still: boolean }) {
  const ai = route % AI_APPS.length
  const mid = g.hub.x + g.hub.w / 2
  return (
    <svg className={'flow-' + g.id} viewBox={`0 0 ${g.w} ${g.h}`} role="img" aria-labelledby={'flow-title-' + g.id}>
      <title id={'flow-title-' + g.id}>A request from an AI app goes through the ArchiTECH MCP Connector, is shown to you first, and then runs in Revit, Rhino, SketchUp, AutoCAD or Blender.</title>
      <defs>
        <linearGradient id={'flow-hot-' + g.id} x1="0" x2="1"><stop offset="0" stopColor="#7b9be6" stopOpacity="0" /><stop offset=".5" stopColor="#a9c1f5" /><stop offset="1" stopColor="#7b9be6" stopOpacity="0" /></linearGradient>
      </defs>

      {AI_APPS.map((name, i) => {
        const b = g.ai(i)
        return (
          <g key={name} className={'flow-node flow-ai' + (i === ai ? ' is-on' : '')}>
            <path className="flow-wire" d={g.inPath(i)} />
            {!still && i === ai && <circle className="flow-packet" r="4"><animateMotion dur="1.3s" repeatCount="indefinite" path={g.inPath(i)} /></circle>}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} />
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 5}>{name}</text>
          </g>
        )
      })}

      <g className="flow-hub">
        <rect x={g.hub.x} y={g.hub.y} width={g.hub.w} height={g.hub.h} rx={g.hub.r} />
        <path d={`M${g.hub.x} ${g.hub.y + 30}h${g.hub.w}`} />
        <text className="flow-hub-k" x={mid} y={g.hub.y + 21}>ArchiTECH</text>
        <text x={mid} y={g.hub.y + 30 + (g.hub.h - 30) / 2 + 6}>MCP Connector</text>
      </g>
      <path className="flow-wire is-on" d={g.link} />
      {!still && <circle className="flow-packet" r="4"><animateMotion dur="1.3s" begin=".65s" repeatCount="indefinite" path={g.link} /></circle>}

      <g className="flow-gate">
        <circle className="flow-gate-face" cx={g.gate.x} cy={g.gate.y} r={g.gate.r} />
        <circle className="flow-gate-ring" cx={g.gate.x} cy={g.gate.y} r={g.gate.r} />
        <path d={`M${g.gate.x - 14} ${g.gate.y - 2}l9 9 19-19`} />
        <text x={g.label.x} y={g.label.y}>shown to you first</text>
      </g>

      {HOSTS.map((host, i) => {
        const b = g.host(i)
        return (
          <g key={host.name} className={'flow-node flow-host' + (i === route ? ' is-on' : '')}>
            <path className="flow-wire" d={g.outPath(i)} />
            {i === route && <path className="flow-hot" stroke={`url(#flow-hot-${g.id})`} d={g.outPath(i)} />}
            {!still && i === route && <circle className="flow-packet" r="4"><animateMotion dur="1.3s" begin="1s" repeatCount="indefinite" path={g.outPath(i)} /></circle>}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} />
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 5}>{host.name}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function ConnectorFlow({ hostSlugs }: { hostSlugs: Set<string> }) {
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState<number | null>(null)
  const [still, setStill] = useState(true)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    setStill(motion.matches)
    if (motion.matches) return
    const timer = setInterval(() => setActive((a) => (a + 1) % HOSTS.length), 2600)
    return () => clearInterval(timer)
  }, [])
  const route = held ?? active

  return (
    <figure className="flow" data-route={route}>
      <FlowGraph g={WIDE} route={route} still={still} />
      <FlowGraph g={TALL} route={route} still={still} />
      <figcaption>
        <ol className="flow-steps">
          <li><b>1</b>Ask in your AI app</li>
          <li><b>2</b>See the change before it runs</li>
          <li><b>3</b>It runs in your design app</li>
        </ol>
        <div className="flow-hosts" role="group" aria-label="Connectors">
          {HOSTS.map((host, i) => hostSlugs.has(host.slug)
            ? <Link key={host.slug} to={'/plugins/' + host.slug} aria-current={i === route ? 'true' : undefined}
                onPointerEnter={() => setHeld(i)} onPointerLeave={() => setHeld(null)} onFocus={() => setHeld(i)} onBlur={() => setHeld(null)}>{host.name}</Link>
            : <span key={host.slug} onPointerEnter={() => setHeld(i)} onPointerLeave={() => setHeld(null)}>{host.name}</span>)}
        </div>
      </figcaption>
    </figure>
  )
}
