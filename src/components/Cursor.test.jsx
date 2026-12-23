import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import Cursor from './Cursor'

// A mouse, with motion allowed: the only case in which the cursor renders.
function stubPointer({ fine = true, reduce = false } = {}) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: query.includes('pointer: fine') ? fine : reduce,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

afterEach(() => {
  document.documentElement.classList.remove('has-cursor')
})

describe('Cursor', () => {
  it('renders nothing for touch pointers or reduced motion', () => {
    stubPointer({ fine: false })
    expect(render(<Cursor />).container).toBeEmptyDOMElement()

    stubPointer({ fine: true, reduce: true })
    expect(render(<Cursor />).container).toBeEmptyDOMElement()
  })

  it('shrinks the ring itself on press, never the wrapper that positions it', () => {
    stubPointer()
    const { container } = render(<Cursor />)
    const ring = container.querySelector('[data-cursor-ring]')
    const positioned = ring.parentElement

    act(() => {
      fireEvent.pointerDown(window)
    })
    // The wrapper carries the pointer position as a transform. A scale on it
    // would scale that position as well and move the ring away from the pointer.
    expect(ring).toHaveClass('scale-75')
    expect(positioned).not.toHaveClass('scale-75')

    act(() => {
      fireEvent.pointerUp(window)
    })
    expect(ring).not.toHaveClass('scale-75')
  })

  it('releases the press when the pointer is cancelled or the window loses focus', () => {
    stubPointer()
    const { container } = render(<Cursor />)
    const ring = container.querySelector('[data-cursor-ring]')

    act(() => {
      fireEvent.pointerDown(window)
    })
    act(() => {
      fireEvent.pointerCancel(window)
    })
    expect(ring).not.toHaveClass('scale-75')

    act(() => {
      fireEvent.pointerDown(window)
    })
    act(() => {
      fireEvent.blur(window)
    })
    expect(ring).not.toHaveClass('scale-75')
  })
})
