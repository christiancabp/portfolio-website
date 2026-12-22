import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { FiExternalLink, FiX } from 'react-icons/fi'

const TABBABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'

// Live-preview modal: embeds a project's deployed site in an iframe so the
// visitor can actually interact with it (play the game, poke the shaders, etc.)
// without leaving the portfolio. Styled as a browser/terminal window to stay
// on-theme with the rest of the site.
//
// `returnFocusTo` is the control that opened the preview; focus goes back to it
// on close. Without it, focus returns to whatever was focused at open.
export default function ProjectModal({ project, onClose, returnFocusTo }) {
  const [loaded, setLoaded] = useState(false)
  const overlayRef = useRef(null)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const titleId = useId()

  // The effect below must run once per open, not each time the parent hands
  // down a new onClose function: re-running would pull focus back out of the
  // demo and onto the close button.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const overlay = overlayRef.current
    const opener = returnFocusTo || document.activeElement

    // Everything behind the dialog is inert while it is open: no clicks, no
    // tab stops, and hidden from assistive tech (which is what aria-modal
    // promises).
    const background = [...document.body.children].filter(
      (el) => el !== overlay && !el.inert && el.tagName !== 'SCRIPT',
    )
    background.forEach((el) => {
      el.inert = true
    })

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return
      // Tab order is managed by hand so the trap holds in every browser.
      const stops = [...dialogRef.current.querySelectorAll(TABBABLE)]
      if (stops.length === 0) return
      const at = stops.indexOf(document.activeElement)
      const next = e.shiftKey
        ? at <= 0
          ? stops.length - 1
          : at - 1
        : at === stops.length - 1
          ? 0
          : at + 1
      e.preventDefault()
      stops[next].focus()
    }
    // Keys pressed inside the embedded site never reach this document (it is
    // another origin), so Escape only works while focus is on the dialog's own
    // chrome. The close button is the exit that always works.
    document.addEventListener('keydown', onKeyDown)

    closeRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      background.forEach((el) => {
        el.inert = false
      })
      if (opener?.isConnected) opener.focus?.()
    }
  }, [returnFocusTo])

  return createPortal(
    <motion.div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-0 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden border border-border bg-surface shadow-[12px_12px_0_0_var(--signal)] sm:h-[85vh]"
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        <h2 id={titleId} className="sr-only">
          {project.title} live preview
        </h2>

        {/* Header — browser/terminal chrome */}
        <div className="flex items-center gap-3 border-b border-border bg-bg px-3 py-2 sm:px-4">
          {/* Traffic-light dots — subtle window-chrome cue */}
          <div className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-signal" />
            <span className="h-3 w-3 rounded-full bg-bone/70" />
            <span className="h-3 w-3 rounded-full border border-border bg-muted/30" />
          </div>

          {/* Address-bar pill */}
          <div className="min-w-0 flex-1 truncate rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-muted">
            {project.projectLink}
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={project.projectLink}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${project.title} in a new tab`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-accent"
            >
              <FiExternalLink aria-hidden="true" size={17} />
            </a>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-signal px-3.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              close
              <FiX aria-hidden="true" size={15} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 bg-bg">
          <iframe
            src={project.projectLink}
            title={`${project.title} live preview`}
            className={`h-full w-full border-0 transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setLoaded(true)}
            // The address comes from the CMS. The sandbox lets the demo run and
            // keep its own storage, open links and take a form post, but not
            // navigate this page away or raise alert/prompt dialogs over it.
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock"
            allow="fullscreen; autoplay; gamepad; clipboard-write; xr-spatial-tracking"
          />

          {/* Loading state — terminal-style launch line + spinner */}
          {!loaded && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-5 bg-bg">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent motion-reduce:animate-none" />
              <p className="font-mono text-xs text-muted sm:text-sm">
                <span className="text-accent">cbermeo:~$</span> launching {project.title}…
                <span className="caret-blink ml-0.5 text-accent">▊</span>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
