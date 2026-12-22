import Reveal from '../../components/Reveal'
import { APPROVAL_PATH, DECISIONS, LESSONS, STACK } from './content'

const pad = (n) => String(n).padStart(2, '0')

function Heading({ children }) {
  return (
    <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
      <span aria-hidden="true">/ </span>
      {children}
    </h3>
  )
}

// The technical story: how CHARLI reaches the house, the decisions behind that,
// and what the first version got wrong. Always on the page, never behind a
// toggle, so it can be skimmed, searched and linked to.
export default function DeepDive() {
  return (
    <div>
      <Reveal>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">
          CHARLI is a <span className="text-text">Hermes Agent</span> on a Mac mini. It reaches the
          house only through <span className="text-text">Home Assistant</span>, using HA's own MCP
          server for everyday control and my{' '}
          <span className="font-mono text-base text-text">charli-home</span> MCP server for
          awareness (who's home, camera events, recording health, device history) and guarded
          actions. Room voice runs through HA's Assist pipeline (Whisper + Piper). The local models
          are optional; if they're off, everything carries on.
        </p>
      </Reveal>

      <Reveal className="mt-14">
        <Heading>one sensitive request, step by step</Heading>
        {/* 1px gaps over a border-colored background draw the grid lines. */}
        <ol className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {APPROVAL_PATH.map((step, i) => (
            <li key={step.title} className="bg-bg p-5">
              <p className="font-mono text-xs text-muted">
                <span className="text-accent">{pad(i + 1)}</span>
                <span aria-hidden="true"> · </span>
                <span className="sr-only">, handled by </span>
                {step.where}
              </p>
              <p className="mt-3 font-semibold leading-snug text-text">{step.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
          The model takes part in step 01 only. After that the request is in the hands of code, a
          person and the platform, so a prompt injection can ask but never act.
        </p>
      </Reveal>

      <div id="decisions" className="mt-16 scroll-mt-28">
        <Reveal>
          <Heading>decisions</Heading>
        </Reveal>
        <ol className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {DECISIONS.map((d, i) => (
            <Reveal key={d.title} delay={(i % 2) * 0.06}>
              <li className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="display-wide text-outline w-16 shrink-0 text-4xl leading-[0.8]"
                >
                  {pad(i + 1)}
                </span>
                <div>
                  <p className="font-semibold leading-snug text-text">{d.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{d.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>

      <div id="lessons" className="mt-16 scroll-mt-28">
        <Reveal>
          <Heading>lessons from v1, turned into rules</Heading>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            Each rule below exists because the first version failed without it.
          </p>
        </Reveal>
        <div
          aria-hidden="true"
          className="mt-6 hidden gap-8 border-b border-border pb-3 font-mono text-xs uppercase tracking-wider text-muted md:grid md:grid-cols-[3rem_1fr_1fr]"
        >
          <span />
          <span>what went wrong</span>
          <span>the rule now</span>
        </div>
        <ul className="border-t border-border md:border-t-0">
          {LESSONS.map((l, i) => (
            <li key={l.rule} className="border-b border-border">
              <Reveal className="grid gap-2 py-5 md:grid-cols-[3rem_1fr_1fr] md:gap-8">
                <span className="font-mono text-xs text-accent">L/{pad(i + 1)}</span>
                <p className="text-sm leading-relaxed text-muted">
                  <span className="sr-only">What went wrong: </span>
                  {l.incident}
                </p>
                <p className="text-sm font-medium leading-relaxed text-text">
                  <span aria-hidden="true" className="mr-2 text-accent">
                    →
                  </span>
                  <span className="sr-only">The rule now: </span>
                  {l.rule}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      <Reveal className="mt-16">
        <Heading>stack</Heading>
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
      </Reveal>
    </div>
  )
}
