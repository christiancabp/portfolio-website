import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FiLock } from 'react-icons/fi'
import { CHAT } from './content'

// A phone-shaped chat that plays the CHAT script: CHARLI "types" before each
// reply, then the whole thing loops. Reduced motion shows the full conversation.
export default function ChatDemo() {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? CHAT.length : 0)
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    if (reduce) return
    let timer
    if (shown >= CHAT.length) {
      timer = setTimeout(() => setShown(0), 4200)
    } else if (CHAT[shown].from === 'charli' && !typing) {
      timer = setTimeout(() => setTyping(true), 500)
    } else {
      timer = setTimeout(
        () => {
          setTyping(false)
          setShown((n) => n + 1)
        },
        typing ? 1400 : 1100,
      )
    }
    return () => clearTimeout(timer)
  }, [shown, typing, reduce])

  return (
    <div
      aria-label="Example conversation with CHARLI"
      role="img"
      className="relative mx-auto w-full max-w-[22rem] rounded-[2.5rem] border border-border bg-surface p-3 shadow-[10px_10px_0_0_var(--signal)]"
    >
      <div className="overflow-hidden rounded-[2rem] border border-border bg-bg">
        {/* Chat header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-signal font-mono text-xs font-bold text-ink">
            C
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg bg-[#3fb950]" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-text">CHARLI</p>
            <p className="font-mono text-[0.65rem] text-muted">{typing ? 'typing…' : 'online'}</p>
          </div>
          <FiLock size={13} className="ml-auto text-muted" aria-hidden="true" />
        </div>

        {/* Messages, pinned to the bottom like a real chat */}
        <div
          aria-hidden="true"
          // Reduced motion shows the whole conversation at once, so let it grow
          // instead of clipping the first message on narrow phones.
          className={`flex flex-col justify-end gap-2.5 overflow-hidden px-3.5 py-4 ${reduce ? 'min-h-[25rem]' : 'h-[25rem]'}`}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {CHAT.slice(0, shown).map((m, i) => (
              <motion.p
                layout
                key={`${i}-${m.text}`}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className={`max-w-[85%] px-3.5 py-2 text-[0.85rem] leading-snug ${
                  m.from === 'me'
                    ? 'self-end rounded-2xl rounded-br-md bg-signal text-ink'
                    : 'self-start rounded-2xl rounded-bl-md border border-border bg-surface text-text'
                }`}
              >
                {m.text}
              </motion.p>
            ))}
            {typing && (
              <motion.span
                layout
                key="typing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex gap-1 self-start rounded-2xl rounded-bl-md border border-border bg-surface px-3.5 py-3"
              >
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-1.5 w-1.5 rounded-full bg-muted"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }}
                  />
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
