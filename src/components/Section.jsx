import { motion } from 'motion/react'

export default function Section({ id, title, eyebrow, index, children, className = '' }) {
  // Oversized hollow index numeral + ultra-wide title. The numeral is a
  // decorative "chapter" mark, so it's hidden from assistive tech.
  const marker = index != null ? String(index).padStart(2, '0') : null

  return (
    <section
      id={id}
      className={`mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-32 ${className}`}
    >
      {(title || eyebrow || marker) && (
        // On phones the numeral sits on its own row. Beside the title it took
        // a third of the width, and the ultra-wide face then ran one-word
        // titles ("Experience") past the edge of the screen.
        <header className="mb-14 flex flex-col items-start gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:gap-5 md:mb-20 md:gap-8">
          {marker && (
            <span
              aria-hidden="true"
              className="display-wide text-outline shrink-0 text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.78]"
            >
              {marker}
            </span>
          )}
          <div className="min-w-0 max-w-full pb-1">
            {eyebrow && (
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
                <span aria-hidden="true">/ </span>
                {eyebrow}
              </p>
            )}
            {title && (
              // Mask reveal: the title slides up from behind its own line box.
              // The h2 (which never moves) is what's observed: observing the
              // shifted span meant a title wrapping to 2+ lines stayed clipped
              // out of view and never revealed.
              <motion.h2
                className="overflow-hidden pb-1"
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '-60px' }}
              >
                <motion.span
                  // Phone size: 8.4vw is what a ten-letter word in this face
                  // can take and still fit a 360 px screen. Wrapping inside a
                  // word is the last resort for a title longer than any on the
                  // site today: the h2 clips, so a word that overflowed would
                  // lose its end.
                  className="display-wide block text-balance text-[clamp(1.5rem,8.4vw,2.75rem)] leading-[0.95] [overflow-wrap:anywhere] sm:text-[clamp(1.9rem,5.5vw,4rem)]"
                  variants={{ hidden: { y: '105%' }, shown: { y: 0 } }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  {title}
                </motion.span>
              </motion.h2>
            )}
          </div>
        </header>
      )}
      {children}
    </section>
  )
}
