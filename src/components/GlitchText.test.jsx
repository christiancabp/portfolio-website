import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GlitchText from './GlitchText'

const WORDS = ['developer', 'dad', 'AI enthusiast']

function setReducedMotion(reduce) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: reduce })),
  )
}

const live = (container) => container.querySelector('[data-glitch-live]')

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GlitchText', () => {
  it('reserves its box with an invisible copy of every word', () => {
    setReducedMotion(false)
    const { container } = render(<GlitchText words={WORDS} />)

    const sizers = [...container.querySelectorAll('.invisible')]
    expect(sizers.map((node) => node.textContent)).toEqual(WORDS)
    // The word on show is taken out of the layout, so its width cannot move anything.
    expect(live(container)).toHaveClass('absolute')
    expect(live(container)).toHaveTextContent('developer')
  })

  it('is decorative: hidden from assistive tech', () => {
    setReducedMotion(false)
    const { container } = render(<GlitchText words={WORDS} />)

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('swaps to the next word without a scramble under reduced motion', () => {
    setReducedMotion(true)
    const { container } = render(<GlitchText words={WORDS} interval={1000} />)

    act(() => vi.advanceTimersByTime(1000))
    expect(live(container)).toHaveTextContent('dad')
    expect(live(container).querySelector('span')).toBeNull()

    act(() => vi.advanceTimersByTime(2000))
    expect(live(container)).toHaveTextContent('developer')
  })

  it('scrambles through symbols and settles on the next word', () => {
    setReducedMotion(false)
    const { container } = render(<GlitchText words={WORDS} interval={1000} />)

    act(() => vi.advanceTimersByTime(1000))
    // Mid-scramble: positions that have not settled yet render as dimmed symbols.
    act(() => vi.advanceTimersByTime(100))
    expect(live(container).querySelector('span')).not.toBeNull()
    // Every position has settled within 50 frames; fake timers run them at 16 ms.
    // Stop short of the next interval tick, which would start another scramble.
    act(() => vi.advanceTimersByTime(800))

    expect(live(container)).toHaveTextContent('dad')
    expect(live(container).querySelector('span')).toBeNull()
  })
})
