import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FiChevronDown, FiCode } from 'react-icons/fi'
import { DECISIONS, LESSONS, STACK } from './content'

// The technical story, folded away so the page stays friendly for everyone
// else. Engineers (and engineering recruiters) open it.
export default function DeepDive() {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <div className="border border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="group flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-signal hover:text-ink sm:p-7"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal text-ink transition-colors group-hover:bg-ink group-hover:text-bone">
          <FiCode size={18} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="display-wide block text-xl leading-none sm:text-2xl">
            For engineers: how it's built
          </span>
          <span className="mt-1.5 block font-mono text-xs text-muted group-hover:text-ink">
            security model · lessons from v1 · stack
          </span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <FiChevronDown size={22} aria-hidden="true" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border p-5 sm:p-8">
              <p className="max-w-3xl leading-relaxed text-muted">
                CHARLI is a <span className="text-text">Hermes Agent</span> on a Mac mini. It
                reaches the house only through <span className="text-text">Home Assistant</span>,
                using HA's own MCP server for everyday control and my{' '}
                <span className="font-mono text-sm text-text">charli-home</span> MCP server for
                awareness (who's home, camera events, recording health, device history) and guarded
                actions. Room voice runs through HA's Assist pipeline (Whisper + Piper). The local
                models are optional; if they're off, everything carries on.
              </p>

              <h3 className="mt-12 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                / decisions
              </h3>
              <ol className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
                {DECISIONS.map((d, i) => (
                  <li key={d.title} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="display-wide text-outline shrink-0 text-4xl leading-[0.8]"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="font-semibold leading-snug text-text">{d.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                / lessons from v1, turned into rules
              </h3>
              <ul className="mt-4 border-t border-border">
                {LESSONS.map((l, i) => (
                  <li
                    key={l.rule}
                    className="grid gap-2 border-b border-border py-5 md:grid-cols-[3rem_1fr_1fr] md:gap-8"
                  >
                    <span className="font-mono text-xs text-accent">
                      L/{String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm leading-relaxed text-muted">{l.incident}</p>
                    <p className="text-sm font-medium leading-relaxed text-text">
                      <span aria-hidden="true" className="mr-2 text-accent">
                        →
                      </span>
                      {l.rule}
                    </p>
                  </li>
                ))}
              </ul>

              <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                / stack
              </h3>
              <dl className="mt-6 grid grid-cols-2 gap-8 lg:grid-cols-5">
                {STACK.map((s) => (
                  <div key={s.group}>
                    <dt className="font-mono text-xs text-muted">{s.group}</dt>
                    <dd className="mt-2 space-y-1 text-sm text-text">
                      {s.items.map((item) => (
                        <p key={item}>{item}</p>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
