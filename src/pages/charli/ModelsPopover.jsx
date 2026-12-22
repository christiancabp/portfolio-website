import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LOCAL_MODELS } from './content'

const PANEL_WIDTH = 320
const GAP = 8

// "What models?": an underlined trigger that reveals the local models. Mouse
// hover opens it; a tap or Enter/Space toggles it (touch has no hover); Escape,
// a tap outside, tabbing away, scrolling or resizing closes it. The panel is portaled to <body> with
// fixed coordinates so the neighbouring timeline columns (each in its own
// transformed Reveal) can't paint over it.
export default function ModelsPopover() {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const trigger = useRef(null)
  const panel = useRef(null)
  const closeTimer = useRef(null)
  const openedByHover = useRef(false)
  const panelId = useId()

  const show = () => {
    clearTimeout(closeTimer.current)
    const r = trigger.current.getBoundingClientRect()
    const width = Math.min(PANEL_WIDTH, window.innerWidth - 32)
    const left = Math.min(Math.max(16, r.left), window.innerWidth - width - 16)
    // Open on the side with more room (below if the panel fits there), and cap
    // the height to that room so a short phone screen never cuts the panel off.
    const spaceBelow = window.innerHeight - r.bottom - GAP - 16
    const spaceAbove = r.top - GAP - 16
    const below = spaceBelow >= 440 || spaceBelow >= spaceAbove
    setPos(
      below
        ? { top: r.bottom + GAP, left, width, maxHeight: spaceBelow }
        : { bottom: window.innerHeight - r.top + GAP, left, width, maxHeight: spaceAbove },
    )
    setOpen(true)
  }
  const hideSoon = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 150)
  }

  useEffect(() => {
    if (!open) return
    // No focus hand-back needed: the panel holds nothing focusable, so focus
    // never leaves the trigger.
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onDown = (e) => {
      if (!trigger.current?.contains(e.target) && !panel.current?.contains(e.target)) setOpen(false)
    }
    const close = () => setOpen(false)
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
    }
  }, [open])

  // Once closed (Escape, tap outside, pointer left), the next click is a fresh
  // toggle, not the "click right after hover" case.
  useEffect(() => {
    if (!open) openedByHover.current = false
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          openedByHover.current = true
          show()
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
        onBlur={hideSoon}
        onClick={() => {
          // A mouse click right after hovering keeps it open; a tap toggles.
          if (openedByHover.current) {
            openedByHover.current = false
            return
          }
          open ? setOpen(false) : show()
        }}
        className="whitespace-nowrap font-medium text-accent underline decoration-accent/60 decoration-dotted underline-offset-4 transition-colors hover:decoration-solid focus-visible:decoration-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        What models?
      </button>

      {createPortal(
        <AnimatePresence>
          {open && pos && (
            <motion.div
              ref={panel}
              id={panelId}
              role="region"
              aria-label="Local AI models"
              onPointerEnter={() => clearTimeout(closeTimer.current)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
              initial={{ opacity: 0, y: pos.top != null ? -6 : 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'fixed',
                top: pos.top,
                bottom: pos.bottom,
                left: pos.left,
                width: pos.width,
                maxHeight: pos.maxHeight,
              }}
              className="z-[60] overflow-y-auto overscroll-contain border border-border bg-surface p-4 shadow-[6px_6px_0_0_var(--signal)]"
            >
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-accent">
                In daily use
              </p>
              <ul className="mt-2.5 space-y-2">
                {LOCAL_MODELS.inUse.map((m) => (
                  <li key={m.name} className="leading-tight">
                    <span className="text-sm font-semibold text-text">{m.name}</span>
                    <span className="block text-xs text-muted">{m.job}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-accent">
                On the bench
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {LOCAL_MODELS.bench.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-border px-2.5 py-1 font-mono text-[0.65rem] text-text"
                  >
                    {name}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-border pt-3 font-mono text-[0.65rem] text-muted">
                All on a MacBook Pro M3 Max, via Ollama.
              </p>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
