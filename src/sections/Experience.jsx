import Section from '../components/Section'
import ContentState from '../components/ContentState'
import TimelineEntry from '../components/TimelineEntry'
import { useContent } from '../hooks/useContent'
import { experiencesFixture } from '../lib/fixtures'
import { EXPERIENCES } from '../lib/queries'
import { formatDateRange } from '../lib/format'

export default function Experience() {
  const { data: experiences, status, retry } = useContent(EXPERIENCES, experiencesFixture)
  const items = experiences || []

  return (
    <Section id="experience" index={2} eyebrow="Where I've worked" title="Experience">
      {status !== 'ready' ? (
        <ContentState status={status} noun="experience" onRetry={retry} />
      ) : (
        <div className="mt-2">
          {items.map((item, i) => (
            <TimelineEntry
              key={`${item.company || ''}-${item.role || ''}-${i}`}
              index={i}
              isLast={i === items.length - 1}
              logo={item.logo}
              title={item.role}
              subtitle={item.company}
              subtitleUrl={item.companyUrl || undefined}
              location={item.location}
              dateRange={formatDateRange(item.startDate, item.endDate, item.current)}
            >
              {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                <ul className="space-y-2.5">
                  {item.highlights.map((h, hi) => (
                    <li key={hi} className="flex gap-3 text-[0.95rem] leading-relaxed text-text/75">
                      <span
                        aria-hidden="true"
                        className="mt-[0.6em] h-1.5 w-1.5 shrink-0 bg-signal"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </TimelineEntry>
          ))}
        </div>
      )}
    </Section>
  )
}
