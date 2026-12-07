import './stepTicks.css'

/** A thin bar per picture: done ones dark, the current one filling in logo blue while the display plays. */
export function StepTicks({ count, index, running, hold }: { count: number; index: number; running: boolean; hold: number }) {
  if (count < 2) return null
  return (
    <ol className="step-ticks" data-running={running || undefined} style={{ '--hold': hold + 'ms' } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <li key={i} data-state={i < index ? 'done' : i === index ? 'now' : undefined} />)}
    </ol>
  )
}
