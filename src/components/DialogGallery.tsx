import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, Moon, Sun, X } from 'lucide-react'
import type { DialogShot, Product } from '../data/types'
import { asset } from './Brand'
import { dialogAlt, imageProps, leadShot } from './dialogImage'
import { prefetch, useAutoStep } from './useAutoStep'
import { StepTicks } from './StepTicks'
import './dialogGallery.css'

const sourceNote = (shot: DialogShot) => shot.real ? 'Screenshot of the installed build' : 'Rendered from the product’s own window, with sample data'

/**
 * Every real dialog of one product as a stepper: a tab per dialog state, a stage that never changes size,
 * a Dark/Light switch only where a light image exists, and a 1:1 zoom view.
 */
export function DialogGallery({ product, eager = false, ratio, dark = false }: { product: Product; eager?: boolean; ratio?: number; dark?: boolean }) {
  // Open on the largest picture (a screenshot first when two are the same size), so a narrow strip
  // such as a chat excerpt never sets the shape of the stage for every full window after it.
  const lead = leadShot(product.dialogs)
  const dialogs = lead ? [lead, ...product.dialogs.filter((shot) => shot !== lead)] : product.dialogs
  // It plays through the windows like a GIF until the reader steps by hand.
  const auto = useAutoStep(dialogs.length)
  const index = auto.index
  const [light, setLight] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const lightbox = useRef<HTMLDialogElement>(null)
  const tabs = useRef<HTMLDivElement>(null)
  const shot = dialogs[index]
  useEffect(() => {
    const next = dialogs[(index + 1) % dialogs.length]
    if (next) prefetch(imageProps(next[light && next.light ? 'light' : 'dark']!))
  }, [index, light, dialogs])
  // Auto-stepping keeps the tab strip in step, without moving the page.
  useEffect(() => {
    const strip = tabs.current, tab = strip?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]
    if (strip && tab) strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' })
  }, [index])
  if (!shot) return null
  const theme = light && shot.light ? 'light' : 'dark'
  const image = shot[theme]!
  const id = 'dialogs-' + product.slug
  // The stage keeps the shape of the product's first (main) window, so stepping never moves the page.
  const stage = ratio ?? Math.max(1.25, dialogs[0].dark[1] / dialogs[0].dark[2])
  // The frame fits the picture on show: a small confirmation or a chat excerpt gets a small frame, not the
  // empty height of the main window. A fixed ratio (the home page) keeps one height for every picture.
  // While it plays, the frame keeps the height of the tallest window, so the page below never jumps.
  const fit = Math.max(Math.max(...dialogs.map((d) => d.dark[2])) + 72, 280)

  const select = (next: number, focus = false) => {
    auto.go(next)
    const tab = tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    if (focus) tab?.focus({ preventScroll: true })
  }
  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const count = dialogs.length
    const next = event.key === 'ArrowRight' ? (index + 1) % count
      : event.key === 'ArrowLeft' ? (index + count - 1) % count
      : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : undefined
    if (next === undefined) return
    event.preventDefault()
    select(next, true)
  }

  return (
    <div className={dark ? 'dg on-dark' : 'dg'} ref={auto.ref as React.RefObject<HTMLDivElement>} {...auto.hover}>
      <div className="dg-head">
        <div className="dg-tabs" role="tablist" aria-label={product.name + ' dialogs'} ref={tabs}>
          {dialogs.map((item, i) => (
            <button type="button" role="tab" key={item.dark[0]} id={id + '-tab-' + i} aria-selected={i === index} aria-controls={id + '-panel'}
              tabIndex={i === index ? 0 : -1} onClick={() => select(i)} onKeyDown={onKey}>{item.state}</button>
          ))}
        </div>
        {/* Stepping and the theme sit above the frame, so they stay put while the frame changes height. */}
        <div className="dg-tools">
            {dialogs.length > 1 && (
              <div className="dg-step" role="group" aria-label="Step through the dialogs">
                <button type="button" onClick={() => select(index - 1)} disabled={index === 0} aria-label="Previous dialog"><ArrowLeft size={17} aria-hidden="true" /></button>
                <span>{index + 1} / {dialogs.length}</span>
                <button type="button" onClick={() => select(index + 1)} disabled={index + 1 === dialogs.length} aria-label="Next dialog"><ArrowRight size={17} aria-hidden="true" /></button>
              </div>
            )}
          {shot.light && (
            <div className="dg-theme" role="group" aria-label="Dialog theme">
              <button type="button" aria-pressed={!light} onClick={() => setLight(false)}><Moon size={14} aria-hidden="true" /> Dark</button>
              <button type="button" aria-pressed={light} onClick={() => setLight(true)}><Sun size={14} aria-hidden="true" /> Light</button>
            </div>
          )}
        </div>
      </div>
      <div className="dg-panel" role="tabpanel" id={id + '-panel'} aria-labelledby={id + '-tab-' + index}>
        <button type="button" className="dg-stage" style={{ aspectRatio: String(stage), maxHeight: `min(82vh, ${fit}px)` }} onClick={() => { setZoomed(true); lightbox.current?.showModal() }}
          aria-label={'Zoom the ' + shot.title + ' dialog to 1:1'}>
          <img key={image[0]} className="step-fade" {...imageProps(image)} alt={dialogAlt(product, shot, theme)} decoding="async"
            loading={eager && index === 0 ? 'eager' : 'lazy'} fetchPriority={eager && index === 0 ? 'high' : undefined} />
          <span className="dg-zoom" aria-hidden="true"><Maximize2 size={15} /> 1:1</span>
        </button>
        <StepTicks count={dialogs.length} index={index} running={auto.running} hold={auto.hold} />
        <div className="dg-foot">
          <p className="dg-caption" aria-live="polite">
            <strong>{shot.title}</strong>
            <span>{shot.kind}. {sourceNote(shot)}.</span>
          </p>
        </div>
      </div>

      {/* Native modal dialog: the browser traps focus, closes on Esc and returns focus to the stage. */}
      <dialog className="dg-lightbox" ref={lightbox} aria-labelledby={id + '-zoom-title'} onClose={() => setZoomed(false)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <header>
          <p id={id + '-zoom-title'}><strong>{shot.title}</strong><span>{image[1]} × {image[2]} px, shown at 1:1</span></p>
          <button type="button" autoFocus onClick={() => lightbox.current?.close()}><X size={17} aria-hidden="true" /> Close</button>
        </header>
        <div className="dg-lightbox-scroll" tabIndex={0} role="region" aria-label="Full-size dialog image. Scroll to pan.">
          {zoomed && <img src={asset(image[0])} width={image[1]} height={image[2]} alt={dialogAlt(product, shot, theme)} decoding="async" />}
        </div>
      </dialog>
    </div>
  )
}
