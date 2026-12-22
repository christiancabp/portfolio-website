import { useLayoutEffect } from 'react'
import { motion } from 'motion/react'
import Rise from '../../components/Rise'
import { FiArrowLeft, FiArrowUpRight, FiLock } from 'react-icons/fi'
import Cursor from '../../components/Cursor'
import Footer from '../../components/Footer'
import Reveal from '../../components/Reveal'
import ScrollProgress from '../../components/ScrollProgress'
import Section from '../../components/Section'
import ThemeToggle from '../../components/ThemeToggle'
import ChatDemo from './ChatDemo'
import DeepDive from './DeepDive'
import DeskCompanion from './DeskCompanion'
import EngineerBrief from './EngineerBrief'
import Horizon from './Horizon'
import Topology from './Topology'
import { CAPABILITIES, STATS } from './content'
import { watchHash } from '../../lib/hashScroll'

// Case study for CHARLI. The repo is private (it maps a real family's house),
// so this page tells the story instead of linking to the code. It has two
// readers: family-friendly language carries the tour, and an engineer gets a
// short brief under the hero that jumps to the engineering section (DeepDive),
// which is always open. The roadmap comes last: it is plans, not work done.

const EASE = [0.16, 1, 0.3, 1]

function TopBar() {
  return (
    <nav className="fixed inset-x-0 top-3 z-50 px-3 sm:top-5">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between rounded-full border border-border bg-bg/70 pl-5 pr-2 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        <a
          href="/"
          className="group inline-flex items-baseline font-mono text-base font-semibold tracking-tight text-text"
          aria-label="Home"
        >
          <span className="text-accent transition-transform group-hover:-translate-x-0.5">~/</span>
          <span>cb</span>
          <span className="text-muted">/charli</span>
          <span aria-hidden="true" className="caret-blink ml-0.5 text-accent">
            _
          </span>
        </a>
        <div className="flex items-center gap-1.5">
          <a
            href="#engineering"
            className="hidden rounded-full px-3.5 py-2 font-mono text-[0.8rem] font-medium lowercase text-muted transition-colors hover:text-text sm:inline-flex"
          >
            for engineers
          </a>
          <a
            href="/#projects"
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[0.8rem] font-medium lowercase text-muted transition-colors hover:text-text"
          >
            <FiArrowLeft size={14} aria-hidden="true" />
            <span className="hidden sm:inline">all projects</span>
            <span className="sm:hidden">back</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  )
}

export default function CharliPage() {
  // Land on #engineering and the other anchors when the page is opened from a link.
  useLayoutEffect(() => watchHash(), [])

  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-text">
      <ScrollProgress />
      <TopBar />
      <main>
        {/* Hero: the pitch beside a live chat. */}
        <header
          id="hero"
          className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-32 sm:px-8 md:pt-40 lg:grid-cols-[1.25fr_1fr]"
        >
          {/* @container: the title sizes to this column (cqi), since Anybody's wide axis
              makes "C.H.A.R.L.I." about 7.7× its font size across. */}
          <div className="@container min-w-0">
            <motion.p
              className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-accent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <span aria-hidden="true">/ </span>personal AI · smart home · built at home
            </motion.p>
            <h1>
              <Rise className="display-wide text-[min(12.5cqi,6.4rem)] leading-[0.85]">
                C.H.A.R.L.I.
              </Rise>
              <Rise delay={0.12} className="mt-4 font-mono text-xs text-muted sm:text-sm">
                Christian's Home Artificial Reasoning &amp; Learning Intelligence
              </Rise>
            </h1>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
            >
              <p className="display-tight mt-8 text-[clamp(1.5rem,3.4vw,2.4rem)] leading-[1.05] text-text">
                My own JARVIS, running my real house.
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                CHARLI is the AI assistant I built for my family. They text it like a friend. It
                keeps an eye on the house, answers questions, and never does anything risky without
                a parent's OK.
              </p>
              {/* Says what is and isn't mine before anyone has to ask. */}
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
                The agent and the smart-home platform are off the shelf:{' '}
                <span className="text-text">Hermes Agent</span> and{' '}
                <span className="text-text">Home Assistant</span>. What I wrote is the layer that
                keeps it safe: an MCP server, its policy file, the monitoring and the tests.{' '}
                <a href="#built-on" className="link-underline whitespace-nowrap text-accent">
                  See the split
                </a>
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: EASE }}
          >
            <ChatDemo />
          </motion.div>
        </header>

        {/* Stats + the private-repo note. */}
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Reveal>
            {/* 1px gaps over a border-colored background draw the grid lines. */}
            <dl className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="bg-bg p-5">
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted">
                    {s.label}
                  </dt>
                  <dd className="display-wide mt-2 text-3xl leading-none sm:text-4xl">{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-muted">
              <FiLock size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                The code is private because CHARLI runs a real family's home. Happy to walk through
                it on a call:{' '}
                <a href="/#contact" className="link-underline text-accent">
                  get in touch
                </a>
                .
              </span>
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <EngineerBrief />
          </Reveal>
        </div>

        <Section id="what" index={1} eyebrow="What it does" title="Meet CHARLI">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08} className="h-full">
                <motion.article
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="group h-full border border-border bg-surface p-6 transition-[border-color,box-shadow] duration-300 hover:border-signal hover:shadow-[6px_6px_0_0_var(--signal)]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-signal text-ink transition-transform duration-500 group-hover:rotate-[360deg]">
                    <c.icon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="display-wide mt-6 text-xl leading-tight">{c.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{c.body}</p>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="topology" index={2} eyebrow="How it's wired" title="The setup">
          <Reveal>
            <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted">
              One brain, many ways to reach it. CHARLI lives on a Mac mini at home, the center of
              its workspace: its memory, its tools and its connection to the house. The family texts
              it from their phones or talks to it at the desk, voice in each room goes through the
              house hub, and CHARLI talks to the house through a single, carefully guarded door.
            </p>
          </Reveal>
          <Topology />
        </Section>

        <Section id="engineering" index={3} eyebrow="For engineers" title="How it's built">
          <DeepDive />
        </Section>

        <Section id="desk" index={4} eyebrow="Its body" title="The desk companion">
          <DeskCompanion />
        </Section>

        <Section id="horizon" index={5} eyebrow="What's next" title="On the horizon">
          <Horizon />
        </Section>

        <section className="bg-signal text-ink">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-20 sm:px-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em]">/ want the tour?</p>
              <p className="display-wide mt-4 max-w-2xl text-[clamp(1.8rem,5vw,3.5rem)] leading-[0.95]">
                Let's talk about CHARLI.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="/#contact"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-mono text-sm font-medium text-bone transition-transform hover:-translate-y-0.5"
              >
                Get in touch <FiArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a
                href="/#projects"
                className="inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3 font-mono text-sm font-medium transition-colors hover:bg-ink hover:text-bone"
              >
                <FiArrowLeft size={16} aria-hidden="true" /> All projects
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <div aria-hidden="true" className="grain" />
      <Cursor />
    </div>
  )
}
