import { FiArrowDown } from 'react-icons/fi'
import { ENGINEER_FACTS, PROVENANCE } from './content'

// The short version for a technical reader, straight under the hero: the facts
// worth a second look, what is mine versus off the shelf, and a jump to the
// engineering section. Everyone else can scroll past one panel.
export default function EngineerBrief() {
  return (
    <section
      id="built-on"
      aria-labelledby="brief-title"
      className="scroll-mt-24 border border-border"
    >
      <div className="flex flex-col gap-5 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
            <span aria-hidden="true">/ </span>for engineers
          </p>
          <h2 id="brief-title" className="display-tight mt-2 text-2xl leading-tight sm:text-3xl">
            The short version
          </h2>
        </div>
        <a
          href="#engineering"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-signal px-6 py-3 font-mono text-sm font-medium text-ink transition-transform hover:-translate-y-0.5 sm:self-auto"
        >
          How it's built <FiArrowDown size={16} aria-hidden="true" />
        </a>
      </div>

      <dl className="grid gap-px border-y border-border bg-border sm:grid-cols-3">
        {ENGINEER_FACTS.map((f) => (
          // Phones: the figure sits beside its label to keep the panel short.
          <div
            key={f.label}
            className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 bg-bg p-5 sm:block sm:p-7"
          >
            <dt className="col-start-2 font-mono text-xs uppercase tracking-wider text-muted">
              {f.label}
            </dt>
            <dd className="display-wide col-start-1 row-span-2 row-start-1 text-4xl leading-none sm:mt-2 sm:text-5xl">
              {f.value}
            </dd>
            <dd className="col-start-2 mt-1 text-sm leading-relaxed text-muted sm:mt-3">
              {f.detail}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-px bg-border md:grid-cols-2">
        {PROVENANCE.map((side) => (
          <div key={side.id} className="bg-bg p-5 sm:p-7">
            <h3 className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.25em] text-accent">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 shrink-0 ${
                  side.id === 'mine' ? 'bg-signal' : 'border border-muted'
                }`}
              />
              {side.title}
            </h3>
            <ul className="mt-5 space-y-4">
              {side.items.map((item) => (
                <li key={item.name}>
                  <p className="font-semibold leading-snug text-text">{item.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.what}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
