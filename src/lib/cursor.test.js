import { describe, expect, it } from 'vitest'
import { cursorModeFor } from './cursor'

function mount(html) {
  document.body.innerHTML = html
  return (selector) => document.querySelector(selector)
}

describe('cursorModeFor', () => {
  it('shows the label badge over a labelled control and what is inside it', () => {
    const $ = mount('<button data-cursor="play"><img id="cover" alt="" /></button>')
    expect(cursorModeFor($('#cover'))).toEqual({ kind: 'label', label: 'play' })
    expect(cursorModeFor($('button'))).toEqual({ kind: 'label', label: 'play' })
  })

  it('shows the label over plain content of a labelled region', () => {
    const $ = mount('<article data-cursor="play"><p id="text">About</p></article>')
    expect(cursorModeFor($('#text'))).toEqual({ kind: 'label', label: 'play' })
  })

  it('gives a link inside a labelled region the plain hover ring, not the badge', () => {
    const $ = mount(
      '<article data-cursor="play"><a id="code" href="/x"><svg id="icon"></svg></a></article>',
    )
    expect(cursorModeFor($('#code'))).toEqual({ kind: 'hover', label: '' })
    expect(cursorModeFor($('#icon'))).toEqual({ kind: 'hover', label: '' })
  })

  it('keeps the label when the labelled element sits inside the control', () => {
    const $ = mount('<a href="/x"><span id="chip" data-cursor="read">case study</span></a>')
    expect(cursorModeFor($('#chip'))).toEqual({ kind: 'label', label: 'read' })
  })

  it('uses the hover ring over ordinary controls and steps aside for text fields', () => {
    const $ = mount('<a id="link" href="/x">x</a><input id="field" /><p id="copy">x</p>')
    expect(cursorModeFor($('#link')).kind).toBe('hover')
    expect(cursorModeFor($('#field')).kind).toBe('text')
    expect(cursorModeFor($('#copy')).kind).toBe('idle')
  })
})
