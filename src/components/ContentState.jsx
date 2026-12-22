import { useRef } from 'react'

const SKELETON_ROWS = [0, 1, 2]

/**
 * What a section shows in place of content that is not there to render:
 * a skeleton while the request is in flight, a retry prompt when it failed,
 * and the "nothing yet" line only when it succeeded with nothing in it.
 * Renders nothing for 'ready'.
 */
export default function ContentState({ status, noun = 'content', onRetry }) {
  // Retrying swaps the error panel (and its button) for the skeleton. Focus
  // moves to this wrapper first, which stays mounted across both states, so a
  // keyboard user is still in the section when the result arrives.
  const wrap = useRef(null)
  const retry = () => {
    wrap.current?.focus()
    onRetry()
  }

  if (status === 'loading') {
    return (
      <div ref={wrap} tabIndex={-1} role="status" className="focus:outline-none">
        <span className="sr-only">Loading {noun}…</span>
        {/* Ledger-row ghosts, the same rail + body shape as TimelineEntry. */}
        <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
          {SKELETON_ROWS.map((row) => (
            <div
              key={row}
              className={`grid grid-cols-1 gap-4 border-t py-8 md:grid-cols-[14rem_1fr] md:gap-10 ${
                row === 0 ? 'border-t-transparent pt-2' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-4">
                <div className="h-11 w-11 shrink-0 border border-border bg-surface" />
                <div className="h-3 w-28 bg-border" />
              </div>
              <div className="min-w-0 space-y-4">
                <div className="h-7 w-3/5 bg-border" />
                <div className="h-3 w-1/4 bg-border" />
                <div className="h-3 w-full max-w-2xl bg-border/60" />
                <div className="h-3 w-4/5 max-w-xl bg-border/60" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div
        ref={wrap}
        tabIndex={-1}
        role="alert"
        className="border border-border bg-surface p-6 focus:outline-none sm:p-8"
      >
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
          <span aria-hidden="true">/ </span>couldn't load {noun}
        </p>
        <p className="mt-3 max-w-xl leading-relaxed text-text/75">
          Something went wrong fetching this section. Check your connection and try again.
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={retry}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0_0_var(--text)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Retry
          </button>
        )}
      </div>
    )
  }

  if (status === 'empty') {
    return <p className="text-muted">No {noun} to show yet.</p>
  }

  return null
}
