import { motion } from 'motion/react'
import { FiEye } from 'react-icons/fi'
import Reveal from '../../components/Reveal'
import ModelsPopover from './ModelsPopover'
import { HORIZON } from './content'

export default function Horizon() {
  return (
    <div className="relative">
      {/* The timeline rail fills in from left to right as it scrolls into view. */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-[0.45rem] hidden h-px bg-border md:block"
      >
        <motion.div
          className="h-full origin-left bg-signal"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 0.36 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
        {HORIZON.map((stage, i) => (
          <Reveal key={stage.stage} delay={i * 0.12}>
            <li>
              <span
                aria-hidden="true"
                className={`relative block h-4 w-4 rounded-full border-2 ${
                  i === 0 ? 'border-signal bg-signal' : 'border-border bg-bg'
                }`}
              >
                {i === 0 && (
                  <span className="absolute inset-[-6px] animate-ping rounded-full bg-signal/30" />
                )}
              </span>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                {stage.stage}
              </p>

              {stage.feature && (
                <motion.div
                  whileHover={{ y: -4 }}
                  className="mt-4 border border-signal bg-surface p-5 shadow-[6px_6px_0_0_var(--signal)]"
                >
                  <div className="flex items-center gap-2">
                    <FiEye className="text-accent" aria-hidden="true" />
                    <p className="font-semibold text-text">{stage.feature.title}</p>
                  </div>
                  <p className="display-tight mt-3 text-xl leading-tight text-text">
                    {stage.feature.quote}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{stage.feature.body}</p>
                </motion.div>
              )}

              <ul className="mt-4 space-y-3">
                {stage.items.map((item) => (
                  <li key={item.text || item} className="flex gap-3 leading-snug text-text">
                    <span aria-hidden="true" className={i === 0 ? 'text-accent' : 'text-muted'}>
                      {i === 0 ? '●' : '○'}
                    </span>
                    <span>
                      {item.text || item}
                      {item.models && (
                        <>
                          {' '}
                          <ModelsPopover />
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}
