import { describe, it, expect } from 'vitest'
import { GLITCH_CHARS, buildScramble, nextIndex, scrambleFrame } from './glitch'

describe('nextIndex', () => {
  it('advances to the next role', () => expect(nextIndex(0, 6)).toBe(1))
  it('wraps around at the end', () => expect(nextIndex(5, 6)).toBe(0))
})

const text = (cells) => cells.map((cell) => cell.char).join('')

describe('scramble', () => {
  it('shows the old word before any position has started', () => {
    const queue = buildScramble('dad', 'engineer', () => 0.99) // every start is late
    const { cells, done } = scrambleFrame(queue, 0)

    expect(text(cells)).toBe('dad')
    expect(cells.every((cell) => !cell.scrambled)).toBe(true)
    expect(done).toBe(false)
  })

  it('shows glitch symbols, flagged as scrambled, while a position is in transit', () => {
    const queue = buildScramble('dad', 'engineer', () => 0) // start 0, end 10
    const { cells, done } = scrambleFrame(queue, 5, () => 0)

    expect(cells).toHaveLength(8)
    for (const cell of cells) {
      expect(cell.scrambled).toBe(true)
      expect(GLITCH_CHARS).toContain(cell.char)
    }
    expect(done).toBe(false)
  })

  it('settles on the new word, dropping positions it does not have', () => {
    const queue = buildScramble('AI enthusiast', 'dad', () => 0)
    const { cells, done } = scrambleFrame(queue, 10)

    expect(text(cells)).toBe('dad')
    expect(cells.every((cell) => !cell.scrambled)).toBe(true)
    expect(done).toBe(true)
  })
})
