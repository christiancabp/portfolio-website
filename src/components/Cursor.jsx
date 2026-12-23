import { useEffect, useRef, useState } from 'react'
import { cursorModeFor } from '../lib/cursor'
import { useMediaQuery } from '../lib/useMediaQuery'

// Custom cursor for fine pointers only: a signal dot that tracks exactly, plus
// a lagging ring that swells over interactive elements. Any element with a
// `data-cursor="label"` attribute turns the ring into a filled badge showing
// that label (e.g. project covers → "play").
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const fine = useMediaQuery('(pointer: fine)')
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const enabled = fine && !reduce
  const [mode, setMode] = useState({ kind: 'idle', label: '' })
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')

    const pos = { x: -100, y: -100, rx: -100, ry: -100 }
    let raf = 0
    let tracking = false
    let shown = false

    const show = (v) => {
      if (v === shown) return
      shown = v
      if (dot.current) dot.current.style.opacity = v ? '1' : '0'
      if (ring.current) ring.current.style.opacity = v ? '1' : '0'
    }

    const loop = () => {
      pos.rx += (pos.x - pos.rx) * 0.2
      pos.ry += (pos.y - pos.ry) * 0.2
      // Once the ring has caught up there is nothing left to animate, so the
      // loop stops until the pointer moves again instead of running every
      // frame for as long as the page is open.
      const settled = Math.abs(pos.x - pos.rx) < 0.1 && Math.abs(pos.y - pos.ry) < 0.1
      if (settled) {
        pos.rx = pos.x
        pos.ry = pos.y
      }
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0)`
      raf = settled ? 0 : requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      if (!tracking) {
        // First sighting: start the ring on the pointer, not flying in from a corner.
        tracking = true
        pos.rx = pos.x
        pos.ry = pos.y
      }
      if (!raf) raf = requestAnimationFrame(loop)
      show(true)
    }

    const onOver = (e) => {
      // Iframes swallow pointer events, so the dot would freeze at the edge.
      if (e.target.tagName === 'IFRAME') return show(false)
      setMode(cursorModeFor(e.target))
    }

    const onLeave = () => show(false)
    // The press shrink is state on the inner ring, never a class on the
    // positioned wrapper: `scale` there would scale the wrapper's translate
    // too and throw the ring toward the top-left corner while the button is held.
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    // A drag that ends outside the window, or one the browser takes over,
    // never sends pointerup.
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('blur', onUp)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('blur', onUp)
    }
  }, [enabled])

  if (!enabled) return null

  const ringSize =
    mode.kind === 'label'
      ? 'h-24 w-24 bg-signal border-signal'
      : mode.kind === 'hover'
        ? 'h-14 w-14 bg-signal/15 border-signal'
        : mode.kind === 'text'
          ? 'h-0 w-0 border-transparent'
          : 'h-9 w-9 border-text/40'

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <div ref={ring} className="absolute left-0 top-0 opacity-0 transition-opacity duration-200">
        <div
          data-cursor-ring
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-300 ease-out ${ringSize} ${pressed ? 'scale-75' : ''}`}
        >
          {mode.kind === 'label' && (
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
              {mode.label}
            </span>
          )}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 opacity-0">
        <div
          className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal transition-transform duration-200 ${
            mode.kind === 'label' || mode.kind === 'text' ? 'scale-0' : ''
          }`}
        />
      </div>
    </div>
  )
}
