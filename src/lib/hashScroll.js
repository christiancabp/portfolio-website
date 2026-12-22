// Deep links (/#projects, /#contact). The browser tries its own fragment scroll
// while the HTML is parsed, before React has rendered the section it points at,
// so a fresh load of /#projects used to stay at the top of the page.

// How long a landed deep link stays pinned to its target once the page has
// loaded and its web fonts are in. Until then, and for this long after, late
// content, images and the font swap can still change the height of everything
// above the target.
const FOLLOW_MS = 4000

// Any of these means the visitor has taken over the scroll position.
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown']

export function hashToId(hash) {
  if (typeof hash !== 'string') return ''
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw) return ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw // a stray "%" is not a reason to give up on the link
  }
}

// Resolves when the document has loaded and its fonts have finished loading.
function pageSettled(win) {
  const doc = win.document
  const loaded =
    doc.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => win.addEventListener('load', resolve, { once: true }))
  return Promise.all([loaded, doc.fonts?.ready]).catch(() => {})
}

// Scrolls the element the hash names into view. Returns whether there was one.
export function scrollToHash(hash, { doc = document, behavior = 'instant' } = {}) {
  const id = hashToId(hash)
  const target = id ? doc.getElementById(id) : null
  if (!target) return false
  // The section's own scroll-margin keeps it clear of the fixed navbar.
  target.scrollIntoView({ behavior, block: 'start' })
  return true
}

/**
 * Lands the current hash on its section and keeps doing so on hashchange.
 * Returns a cleanup function.
 *
 * `navigationType` is the Navigation Timing type of this page load. Only a
 * fresh navigation is scrolled on start: on a reload or a Back/Forward visit
 * the browser restores the position the visitor left, which beats the hash.
 */
export function watchHash({
  win = window,
  followMs = FOLLOW_MS,
  navigationType = win.performance?.getEntriesByType?.('navigation')[0]?.type ?? 'navigate',
} = {}) {
  const doc = win.document
  const reduceMotion = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  let stopFollowing = () => {}

  // Re-pins the target whenever the page changes height, until the visitor
  // takes over the scrolling or the page has had time to settle.
  function follow() {
    stopFollowing()
    if (!hashToId(win.location.hash)) return

    // Re-pin only when the height really changed. An observer always reports
    // once on start; acting on that report when nothing moved would cut short
    // a smooth scroll that has just begun. Comparing with the height measured
    // here (not skipping the first report) also catches a change that lands
    // before the first report, such as web fonts swapping in on the first frame.
    let height = doc.body.getBoundingClientRect().height
    const observer =
      typeof win.ResizeObserver === 'function'
        ? new win.ResizeObserver((entries) => {
            const next = entries[entries.length - 1]?.contentRect.height
            if (next == null || Math.abs(next - height) < 0.5) return
            height = next
            scrollToHash(win.location.hash, { doc, behavior: 'instant' })
          })
        : null
    observer?.observe(doc.body)

    let timer = 0
    let stopped = false
    const stop = () => {
      stopped = true
      observer?.disconnect()
      win.clearTimeout(timer)
      USER_EVENTS.forEach((name) => win.removeEventListener(name, stop))
      stopFollowing = () => {}
    }
    pageSettled(win).then(() => {
      if (!stopped) timer = win.setTimeout(stop, followMs)
    })
    USER_EVENTS.forEach((name) => win.addEventListener(name, stop, { passive: true }))
    stopFollowing = stop
  }

  const onHashChange = () => {
    scrollToHash(win.location.hash, { doc, behavior: reduceMotion ? 'instant' : 'smooth' })
    follow()
  }

  if (navigationType === 'navigate') {
    scrollToHash(win.location.hash, { doc })
    // Following also covers a target that does not exist yet: it is looked up
    // again each time the page grows.
    follow()
  }
  win.addEventListener('hashchange', onHashChange)

  return () => {
    stopFollowing()
    win.removeEventListener('hashchange', onHashChange)
  }
}
