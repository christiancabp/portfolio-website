import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hashToId, scrollToHash, watchHash } from './hashScroll'

// jsdom has no layout, so scrollIntoView is a spy on the target element and
// ResizeObserver is a stand-in the test fires by hand.
let section
let observers
let stops

// Starts a watcher that afterEach stops, whatever the test's outcome.
function watch(options) {
  const stop = watchHash(options)
  stops.push(stop)
  return stop
}

class FakeResizeObserver {
  constructor(callback) {
    this.callback = callback
    this.active = false
    this.disconnect = vi.fn(() => {
      this.active = false
    })
    observers.push(this)
  }
  observe() {
    this.active = true
  }
  // Reports the body's height, as the real one does on start and on every
  // change, for as long as it is connected. jsdom lays nothing out, so the
  // height the code measures for itself is 0.
  fire(height = 0) {
    if (this.active) this.callback([{ contentRect: { height } }])
  }
}

function setReducedMotion(reduce) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query) => ({ matches: reduce && query.includes('prefers-reduced-motion') })),
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  observers = []
  stops = []
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  setReducedMotion(false)
  section = document.createElement('section')
  section.id = 'projects'
  section.scrollIntoView = vi.fn()
  document.body.appendChild(section)
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  stops.forEach((stop) => stop())
  vi.useRealTimers()
  section.remove()
  window.history.replaceState(null, '', '/')
})

describe('hashToId', () => {
  it('strips the leading #', () => {
    expect(hashToId('#projects')).toBe('projects')
    expect(hashToId('projects')).toBe('projects')
  })

  it('decodes an encoded id', () => {
    expect(hashToId('#caf%C3%A9')).toBe('café')
  })

  it('returns an empty id for no hash, a bare # or a non-string', () => {
    expect(hashToId('')).toBe('')
    expect(hashToId('#')).toBe('')
    expect(hashToId(undefined)).toBe('')
  })

  it('keeps a malformed escape as written instead of throwing', () => {
    expect(hashToId('#100%')).toBe('100%')
  })
})

describe('scrollToHash', () => {
  it('scrolls the named element into view without animation by default', () => {
    expect(scrollToHash('#projects')).toBe(true)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
  })

  it('reports false and scrolls nothing when no element has that id', () => {
    expect(scrollToHash('#nope')).toBe(false)
    expect(scrollToHash('')).toBe(false)
    expect(section.scrollIntoView).not.toHaveBeenCalled()
  })
})

describe('watchHash', () => {
  it('lands a fresh load of /#projects on the section', () => {
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'navigate' })

    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
  })

  it('does nothing on a load without a hash', () => {
    watch({ navigationType: 'navigate' })

    expect(section.scrollIntoView).not.toHaveBeenCalled()
    expect(observers).toHaveLength(0)
  })

  it('leaves a reload or a Back/Forward visit to the browser’s scroll restoration', () => {
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'reload' })
    watch({ navigationType: 'back_forward' })

    expect(section.scrollIntoView).not.toHaveBeenCalled()
  })

  it('re-pins the section when content arriving later changes the page height', () => {
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'navigate' })
    const [observer] = observers

    observer.fire(0) // the report every observer makes on start: nothing changed
    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)

    observer.fire(1200) // the page grew
    expect(section.scrollIntoView).toHaveBeenCalledTimes(2)
    expect(section.scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'instant', block: 'start' })

    observer.fire(1200) // same height again: nothing to correct
    expect(section.scrollIntoView).toHaveBeenCalledTimes(2)
  })

  it('re-pins when the height already differs in the observer’s first report', () => {
    // Web fonts that swap in before the first frame change the layout between
    // the initial scroll and the first report.
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'navigate' })

    observers[0].fire(48)

    expect(section.scrollIntoView).toHaveBeenCalledTimes(2)
  })

  it('finds a target that did not exist yet when the page loaded', () => {
    section.remove()
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'navigate' })
    const [observer] = observers
    observer.fire(0)

    document.body.appendChild(section)
    observer.fire(900)

    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('does not interrupt the smooth scroll of a hashchange with its first report', () => {
    watch({ navigationType: 'navigate' })
    window.history.replaceState(null, '', '/#projects')
    window.dispatchEvent(new Event('hashchange'))

    observers[0].fire(0)

    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it.each(['wheel', 'touchstart', 'pointerdown', 'keydown'])(
    'stops re-pinning as soon as the visitor acts (%s)',
    (userEvent) => {
      window.history.replaceState(null, '', '/#projects')
      watch({ navigationType: 'navigate' })
      const [observer] = observers
      observer.fire(0)

      window.dispatchEvent(new Event(userEvent))

      expect(observer.disconnect).toHaveBeenCalled()
      observer.fire(1200)
      expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
    },
  )

  it('stops re-pinning once the loaded page has had time to settle', async () => {
    window.history.replaceState(null, '', '/#projects')
    watch({ navigationType: 'navigate', followMs: 4000 })
    const [observer] = observers

    await vi.advanceTimersByTimeAsync(3999)
    expect(observer.disconnect).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(observer.disconnect).toHaveBeenCalled()
  })

  it('keeps re-pinning for as long as web fonts are still loading', async () => {
    let fontsLoaded
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: new Promise((resolve) => (fontsLoaded = resolve)) },
    })
    try {
      window.history.replaceState(null, '', '/#projects')
      watch({ navigationType: 'navigate', followMs: 4000 })
      const [observer] = observers
      observer.fire(0)

      await vi.advanceTimersByTimeAsync(60000)
      observer.fire(48) // the font swap reflowed the page
      expect(section.scrollIntoView).toHaveBeenCalledTimes(2)

      fontsLoaded()
      await vi.advanceTimersByTimeAsync(4000)
      expect(observer.disconnect).toHaveBeenCalled()
    } finally {
      delete document.fonts
    }
  })

  it('scrolls smoothly to the new target on hashchange', () => {
    watch({ navigationType: 'navigate' })

    window.history.replaceState(null, '', '/#projects')
    window.dispatchEvent(new Event('hashchange'))

    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it('never scrolls smoothly when the visitor asked for reduced motion', () => {
    setReducedMotion(true)
    watch({ navigationType: 'navigate' })

    window.history.replaceState(null, '', '/#projects')
    window.dispatchEvent(new Event('hashchange'))

    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
  })

  it('stops listening after cleanup', () => {
    window.history.replaceState(null, '', '/#projects')
    const stop = watch({ navigationType: 'navigate' })
    const [observer] = observers
    stop()

    window.dispatchEvent(new Event('hashchange'))

    expect(observer.disconnect).toHaveBeenCalled()
    expect(section.scrollIntoView).toHaveBeenCalledTimes(1)
  })
})
