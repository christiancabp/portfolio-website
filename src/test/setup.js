import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

// jsdom has no IntersectionObserver, which motion's whileInView (Reveal and the
// Section titles) needs. Nothing is ever "in view" in a test; the content is in
// the DOM either way, which is what the tests read.
if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
}
