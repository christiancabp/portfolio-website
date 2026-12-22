import { useEffect, useState } from 'react'
import { buildScramble, nextIndex, scrambleFrame } from '../lib/glitch'

const plain = (word) => [...word].map((char) => ({ char, scrambled: false }))

export default function GlitchText({ words, interval = 2400, className = '' }) {
  const [cells, setCells] = useState(() => plain(words[0]))

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let index = 0
    let current = words[0]
    let raf = 0

    function scrambleTo(next) {
      const queue = buildScramble(current, next)
      let frame = 0
      const run = () => {
        const { cells: shown, done } = scrambleFrame(queue, frame)
        setCells(shown)
        if (done) {
          current = next
        } else {
          frame++
          raf = requestAnimationFrame(run)
        }
      }
      run()
    }

    function cycle() {
      index = nextIndex(index, words.length)
      const next = words[index]
      if (reduce) {
        setCells(plain(next))
        current = next
      } else {
        // A scramble still running (a long word on a slow frame rate) is
        // replaced, not raced.
        cancelAnimationFrame(raf)
        scrambleTo(next)
      }
    }

    const timer = setInterval(cycle, interval)
    return () => {
      clearInterval(timer)
      cancelAnimationFrame(raf)
    }
  }, [words, interval])

  // Decorative/animated; the accessible sentence lives in the Hero's sr-only copy.
  //
  // The box is sized by an invisible copy of every word stacked in one grid
  // cell, so it is always as wide as the longest word and one line tall. The
  // live text is positioned on top and takes no part in layout: changing or
  // scrambling the word can never move anything around it.
  return (
    <span aria-hidden="true" className={`relative inline-grid whitespace-nowrap ${className}`}>
      {words.map((word) => (
        <span key={word} className="invisible col-start-1 row-start-1">
          {word}
        </span>
      ))}
      <span data-glitch-live className="absolute left-0 top-0">
        {cells.map((cell, i) =>
          cell.scrambled ? (
            <span key={i} className="text-accent/60">
              {cell.char}
            </span>
          ) : (
            cell.char
          ),
        )}
      </span>
    </span>
  )
}
