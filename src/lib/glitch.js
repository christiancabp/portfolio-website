export const GLITCH_CHARS = '!<>-_\\/[]{}%=+*^?#'

export function nextIndex(i, len) {
  return (i + 1) % len
}

// One entry per character position: when it starts scrambling and when it
// settles on the next word's character, counted in animation frames.
export function buildScramble(from, to, random = Math.random) {
  const length = Math.max(from.length, to.length)
  const queue = []
  for (let i = 0; i < length; i++) {
    const start = Math.floor(random() * 20)
    const end = start + 10 + Math.floor(random() * 20)
    queue.push({ from: from[i] || '', to: to[i] || '', start, end, char: '' })
  }
  return queue
}

// The characters to show at `frame`, as { char, scrambled } cells, and whether
// every position has settled. Mutates each entry's `char` so a scrambling
// position holds its symbol for a few frames instead of flickering every frame.
export function scrambleFrame(queue, frame, random = Math.random) {
  const cells = []
  let settled = 0
  for (const q of queue) {
    if (frame >= q.end) {
      settled++
      if (q.to) cells.push({ char: q.to, scrambled: false })
    } else if (frame >= q.start) {
      if (!q.char || random() < 0.28) {
        q.char = GLITCH_CHARS[Math.floor(random() * GLITCH_CHARS.length)]
      }
      cells.push({ char: q.char, scrambled: true })
    } else if (q.from) {
      cells.push({ char: q.from, scrambled: false })
    }
  }
  return { cells, done: settled === queue.length }
}
