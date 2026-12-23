import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { FiArrowDownRight, FiArrowUpRight, FiFileText } from 'react-icons/fi'
import GlitchText from '../components/GlitchText'
import HalftoneField from '../components/HalftoneField'
import ProximityText from '../components/ProximityText'
import Rise from '../components/Rise'
import SocialLinks from '../components/SocialLinks'
import { useContent } from '../hooks/useContent'
import { profileFixture } from '../lib/fixtures'
import { PROFILE_WITH_RESUME } from '../lib/queries'
import { ROLES } from '../lib/roles'
import { safeUrl } from '../lib/links'
import { imageUrl } from '../lib/sanity'

const EASE = [0.16, 1, 0.3, 1]

const BUTTON =
  'inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-[0.8rem] font-bold uppercase tracking-wider sm:px-6 sm:py-3.5 sm:text-sm'
const OUTLINE_BUTTON = `${BUTTON} border border-text/30 bg-bg/40 text-text backdrop-blur transition-colors hover:border-text hover:bg-text hover:text-bg`

// Live Eastern-time clock for the hero's meta strip — a small "this is a real
// person, right now" detail. Its own component, so the once-a-second tick
// re-renders these few characters and not the whole hero.
function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now.toLocaleTimeString('en-US', {
    timeZone: 'America/New_York',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function FadeUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

export default function Hero() {
  const { data: profile } = useContent(PROFILE_WITH_RESUME, profileFixture)

  // The headline, the positioning line and the role cycler are hardcoded and
  // must always render (while the profile is loading, failed or empty); only
  // the profile-derived extras below are conditional.
  const p = profile || {}
  const avatar = p.avatar ? imageUrl(p.avatar, 320) : ''
  const resumeUrl = safeUrl(p.resumeUrl)

  return (
    <section id="hero" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* Live halftone shader. The radial gradient underneath is the no-WebGL fallback. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(50rem 36rem at 80% 20%, color-mix(in oklab, var(--signal) 22%, transparent), transparent 70%)',
        }}
      >
        <HalftoneField />
      </div>
      {/* Fade the field into the page so the band below sits on solid ground. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-bg to-transparent"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-14 pt-28 sm:px-8 sm:pt-32">
        {/* Meta strip */}
        <FadeUp delay={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted">
            <span>
              <span className="text-accent">[</span> portfolio / {new Date().getFullYear()}{' '}
              <span className="text-accent">]</span>
            </span>
            <span className="tabular-nums">
              <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-signal" />
              local time <Clock /> ET
            </span>
          </div>
        </FadeUp>

        <div className="flex flex-1 flex-col justify-center py-10 sm:py-12">
          <h1 className="relative">
            <span className="sr-only">
              Software Engineer Christian Bermeo: full-stack since 2022, currently at PCI.
            </span>

            <span aria-hidden="true" className="block">
              <Rise delay={0.15} className="mb-2 sm:mb-4">
                <span className="font-mono text-sm text-muted sm:text-base">
                  <span className="text-accent">cbermeo:~$</span> hello, i&apos;m
                </span>
              </Rise>
              <Rise delay={0.25}>
                <ProximityText
                  text="Christian"
                  className="font-display text-[clamp(2rem,calc((100vw-4rem)*0.112),7.75rem)] uppercase leading-[0.86] tracking-[-0.02em] text-text"
                />
              </Rise>
              <Rise delay={0.38}>
                <span className="flex items-end gap-[0.12em] text-[clamp(2rem,calc((100vw-4rem)*0.112),7.75rem)] leading-[0.86]">
                  <ProximityText
                    text="Bermeo"
                    className="font-display uppercase tracking-[-0.02em] text-text"
                  />
                  <span className="mb-[0.1em] inline-block h-[0.62em] w-[0.34em] shrink-0 bg-signal caret-blink" />
                </span>
              </Rise>
            </span>
          </h1>

          {/* The one line a reader in a hurry needs: title, depth, employer.
              On phones the title takes its own row so the rest fits on one. */}
          <FadeUp delay={0.55} className="mt-6 sm:mt-8">
            <p className="text-base font-medium leading-snug text-text/80 sm:text-xl lg:text-2xl">
              <span className="block text-xl font-bold text-text sm:inline sm:text-[1em]">
                Software Engineer
              </span>
              <span aria-hidden="true" className="hidden px-2.5 text-accent sm:inline">
                ·
              </span>
              <span className="whitespace-nowrap">full-stack since 2022</span>
              <span aria-hidden="true" className="px-2.5 text-accent">
                ·
              </span>
              <span className="whitespace-nowrap">
                currently at{' '}
                <a
                  href="https://www.pci.us"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-text underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-accent"
                >
                  PCI <span className="sr-only">(opens in a new tab)</span>
                </a>
              </span>
            </p>
          </FadeUp>

          <FadeUp delay={0.68} className="mt-4 sm:mt-5">
            <p
              aria-hidden="true"
              className="flex flex-wrap items-baseline gap-x-3 text-base font-medium text-muted sm:text-xl"
            >
              <span>your friendly neighborhood</span>
              <span className="display-tight basis-full text-2xl text-accent sm:basis-auto sm:text-4xl">
                <GlitchText words={ROLES} />
              </span>
            </p>
          </FadeUp>

          <div className="mt-10 grid items-end gap-8 sm:mt-12 lg:grid-cols-[1fr_auto]">
            {(p.tagline || p.bio) && (
              <FadeUp delay={0.78}>
                <p className="max-w-md border-l-2 border-signal pl-4 text-base leading-relaxed text-text/80 sm:text-lg">
                  {p.tagline || p.bio}
                </p>
              </FadeUp>
            )}

            <FadeUp delay={0.88} className="lg:col-start-2">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  className={`group ${BUTTON} bg-signal text-ink shadow-[4px_4px_0_0_var(--text)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--text)]`}
                >
                  get in touch
                  <FiArrowDownRight
                    aria-hidden="true"
                    className="transition-transform group-hover:rotate-[-45deg]"
                  />
                </a>
                <a href="#projects" className={OUTLINE_BUTTON}>
                  see the work
                </a>
                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group ${OUTLINE_BUTTON}`}
                  >
                    <FiFileText aria-hidden="true" />
                    resume <span className="sr-only">(PDF, opens in a new tab)</span>
                    <FiArrowUpRight
                      aria-hidden="true"
                      size={14}
                      className="opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                )}
              </div>
              <SocialLinks socials={p.socials} variant="chip" className="mt-4" />
            </FadeUp>
          </div>
        </div>

        {avatar && (
          <motion.img
            src={avatar}
            alt={p.name || 'Profile'}
            width={176}
            height={176}
            loading="eager"
            initial={{ opacity: 0, rotate: 0, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 6, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
            className="absolute right-6 top-28 hidden h-36 w-36 border-4 border-bone object-cover shadow-2xl grayscale transition-[filter] duration-500 hover:grayscale-0 md:block lg:right-16 lg:h-44 lg:w-44"
          />
        )}
      </div>
    </section>
  )
}
