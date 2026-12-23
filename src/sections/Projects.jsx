import { useCallback, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { FiArrowUpRight, FiBookOpen, FiGithub, FiPlay } from 'react-icons/fi'
import ContentState from '../components/ContentState'
import ProjectModal from '../components/ProjectModal'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import { useContent } from '../hooks/useContent'
import { projectsFixture } from '../lib/fixtures'
import CharliCover from '../components/covers/CharliCover'
import { caseStudyHref, primaryAction } from '../lib/links'
import { bentoSpans, coverPosition, splitProjects } from '../lib/projects'
import { PROJECTS } from '../lib/queries'
import { imageSrcSet, imageUrl } from '../lib/sanity'

const SPAN_CLASS = { 12: 'lg:col-span-12', 7: 'lg:col-span-7', 5: 'lg:col-span-5' }

// The width each cover is drawn at, for the browser to pick a srcset entry.
// Covers are 16:10; in the narrow column the box is taller than that, so the
// image is drawn wider than its column (22rem x 1.6) and cropped.
const COVER_SIZES = {
  12: '(min-width: 1152px) 1088px, 100vw',
  7: '(min-width: 1152px) 625px, (min-width: 1024px) 55vw, 100vw',
  5: '(min-width: 1024px) 565px, 100vw',
}

const KIND_ICON = { 'case-study': FiBookOpen, visit: FiArrowUpRight, preview: FiPlay }

// Projects whose cover is drawn in code instead of a screenshot, by the page
// the card links to. The CMS image stays as the fallback for everything else.
const CODE_COVERS = { '/charli/': CharliCover }

const TEXT_LINK =
  'inline-flex min-h-9 items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-text transition-colors hover:text-accent focus-visible:text-accent'

const pad = (n) => String(n).padStart(2, '0')

// A card's main control: a link for a case study or an outside site, a button
// for the preview modal, a plain box when the project has no link at all.
// `duplicate` marks a second, pointer-only copy of a control that already
// exists as text beside it, so it is kept out of the tab order and the
// accessibility tree.
function PrimaryAction({
  action,
  onPreview,
  cursor = false,
  duplicate = false,
  children,
  ...rest
}) {
  if (!action) return <div {...rest}>{children}</div>

  const shared = {
    ...rest,
    ...(cursor && { 'data-cursor': action.cursor }),
    ...(duplicate
      ? { tabIndex: -1, 'aria-hidden': true }
      : { 'aria-label': action.name, 'data-primary-action': '' }),
  }
  if (action.kind === 'preview') {
    // The modal returns focus to whatever opened it. A pointer-only copy is
    // not focusable, so it names the card's real control instead.
    const opener = (el) =>
      (duplicate && el.closest('article')?.querySelector('[data-primary-action]')) || el
    return (
      <button type="button" onClick={(e) => onPreview(opener(e.currentTarget))} {...shared}>
        {children}
      </button>
    )
  }
  return (
    <a
      href={action.href}
      {...(action.kind === 'visit' && { target: '_blank', rel: 'noreferrer' })}
      {...shared}
    >
      {children}
    </a>
  )
}

function Tags({ tags, className = '' }) {
  if (tags.length === 0) return null
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {tags.map((tag, i) => (
        <li key={`${tag}-${i}`} className="font-mono text-xs lowercase text-text/70">
          <span aria-hidden="true" className="text-accent">
            #
          </span>
          {tag}
        </li>
      ))}
    </ul>
  )
}

function FeaturedCard({ project, number, span, onPreview }) {
  const action = primaryAction(project)
  const full = span === 12
  const title = project.title || 'Project'
  const tags = Array.isArray(project.tags) ? project.tags : []
  const cover = imageUrl(project.image, full ? 1600 : 1000)
  const srcSet = imageSrcSet(project.image, full ? [800, 1200, 1600, 2200] : undefined)
  const Icon = action ? KIND_ICON[action.kind] : null
  const CodeCover = CODE_COVERS[caseStudyHref(project.projectLink)]

  return (
    <article className="flex h-full flex-col">
      {/* The cover is the card's main control. The title, the description and
          the links below are its siblings, never its children: a button or
          link cannot contain other links. */}
      <PrimaryAction
        action={action}
        onPreview={(opener) => onPreview(project, opener)}
        cursor
        className={`group relative block aspect-[16/10] w-full overflow-hidden border border-border bg-surface text-left transition-[border-color,box-shadow] duration-300 sm:aspect-auto ${
          full ? 'sm:h-96 lg:h-[34rem]' : 'sm:h-80 lg:h-[22rem]'
        } ${
          action
            ? 'hover:border-signal hover:shadow-[8px_8px_0_0_var(--signal)] focus-visible:border-signal focus-visible:shadow-[8px_8px_0_0_var(--signal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text'
            : ''
        }`}
      >
        {CodeCover ? (
          <CodeCover />
        ) : cover ? (
          <img
            src={cover}
            {...(srcSet && { srcSet, sizes: COVER_SIZES[span] })}
            alt={action ? '' : title}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: coverPosition(project.image) }}
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transform-none"
          />
        ) : (
          <span className="display-wide text-outline flex h-full items-center justify-center text-6xl">
            {pad(number)}
          </span>
        )}

        <span className="absolute left-0 top-0 flex font-mono text-xs">
          <span className="bg-signal px-3 py-1.5 font-bold text-ink">P/{pad(number)}</span>
          {project.status && (
            <span className="bg-ink px-3 py-1.5 font-medium uppercase tracking-wider text-bone">
              {project.status}
            </span>
          )}
        </span>

        {/* Says what a click does, for keyboard and touch users (the custom
            cursor's badge only exists for a mouse). */}
        {action && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-wider text-bone backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5">
            <Icon size={11} className="shrink-0 text-signal" />
            {action.chip}
          </span>
        )}
      </PrimaryAction>

      <div className="mt-5 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <h3 className="display-wide text-2xl leading-none text-text sm:text-[2rem]">
            {title}
            {project.status && (
              <>
                {' '}
                <span className="sr-only">({project.status})</span>
              </>
            )}
          </h3>
          {(project.codeLink || action) && (
            <div className="flex shrink-0 items-center gap-1">
              {project.codeLink && (
                <a
                  href={project.codeLink}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${title} source code on GitHub (opens in a new tab)`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-text hover:bg-text hover:text-bg"
                >
                  <FiGithub aria-hidden="true" size={16} />
                </a>
              )}
              {action &&
                (action.kind === 'preview' ? (
                  <a
                    href={action.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${title} live site (opens in a new tab)`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-signal text-ink transition-transform hover:rotate-45"
                  >
                    <FiArrowUpRight aria-hidden="true" size={18} />
                  </a>
                ) : (
                  // Goes to the same place as the cover, so it is the cover's
                  // pointer-only twin rather than a second tab stop.
                  <PrimaryAction
                    action={action}
                    duplicate
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-signal text-ink transition-transform hover:rotate-45"
                  >
                    <FiArrowUpRight size={18} />
                  </PrimaryAction>
                ))}
            </div>
          )}
        </div>

        {project.description && (
          <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted">
            {project.description}
          </p>
        )}

        <Tags tags={tags} className="mt-4" />
      </div>
    </article>
  )
}

// Compact row for older, smaller work: it stays on the page without competing
// with the featured cards for attention.
function ExperimentCard({ project, number, onPreview }) {
  const action = primaryAction(project)
  const title = project.title || 'Project'
  const tags = Array.isArray(project.tags) ? project.tags : []
  const cover = imageUrl(project.image, 320)
  const srcSet = imageSrcSet(project.image, [160, 320, 480])
  const Icon = action ? KIND_ICON[action.kind] : null
  const open = (opener) => onPreview(project, opener)

  return (
    <article className="flex items-start gap-4 sm:gap-5">
      <PrimaryAction
        action={action}
        onPreview={open}
        duplicate
        className={`group relative block h-20 w-28 shrink-0 overflow-hidden border border-border bg-surface transition-colors sm:h-24 sm:w-36 ${
          action ? 'hover:border-signal' : ''
        }`}
      >
        {cover ? (
          <img
            src={cover}
            {...(srcSet && { srcSet, sizes: '(min-width: 640px) 154px, 128px' })}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: coverPosition(project.image) }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
          />
        ) : (
          <span className="display-wide text-outline flex h-full items-center justify-center text-2xl">
            {pad(number)}
          </span>
        )}
        <span className="absolute left-0 top-0 bg-signal px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-ink">
          P/{pad(number)}
        </span>
      </PrimaryAction>

      <div className="min-w-0 flex-1">
        <h4 className="display-wide text-base leading-tight text-text">
          {title}
          {project.status && (
            <span className="ml-2 align-middle font-mono text-[0.65rem] font-medium tracking-wider text-muted">
              {project.status}
            </span>
          )}
        </h4>
        {project.description && (
          <p className="mt-1.5 text-sm leading-snug text-muted">{project.description}</p>
        )}
        <Tags tags={tags} className="mt-2" />

        {(action || project.codeLink) && (
          <div className="mt-1.5 flex flex-wrap gap-x-5">
            {action && (
              <PrimaryAction action={action} onPreview={open} className={TEXT_LINK}>
                <Icon aria-hidden="true" size={12} className="shrink-0 text-accent" />
                <span className="link-underline">{action.chip}</span>
              </PrimaryAction>
            )}
            {project.codeLink && (
              <a
                href={project.codeLink}
                target="_blank"
                rel="noreferrer"
                aria-label={`${title} source code on GitHub (opens in a new tab)`}
                className={TEXT_LINK}
              >
                <FiGithub aria-hidden="true" size={12} className="shrink-0 text-accent" />
                <span className="link-underline">code</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default function Projects() {
  const { data: projects, status, retry } = useContent(PROJECTS, projectsFixture)
  // The project on show in the preview modal, with the control that opened it
  // (focus goes back there on close).
  const [preview, setPreview] = useState(null)
  const openPreview = useCallback((project, opener) => setPreview({ project, opener }), [])
  const closePreview = useCallback(() => setPreview(null), [])

  if (status !== 'ready') {
    return (
      <Section id="projects" index={3} eyebrow="Selected work" title="Projects">
        <ContentState status={status} noun="projects" onRetry={retry} />
      </Section>
    )
  }

  const { featured, experiments } = splitProjects(projects)
  const spans = bentoSpans(featured.length)

  return (
    <Section id="projects" index={3} eyebrow="Selected work" title="Projects">
      {featured.length > 0 && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-14 lg:grid-cols-12">
          {featured.map((project, i) => (
            <Reveal
              key={project._id || project.title || i}
              delay={spans[i] === 5 ? 0.1 : 0}
              className={SPAN_CLASS[spans[i]]}
            >
              <FeaturedCard
                project={project}
                number={i + 1}
                span={spans[i]}
                onPreview={openPreview}
              />
            </Reveal>
          ))}
        </div>
      )}

      {experiments.length > 0 && (
        <div className={featured.length > 0 ? 'mt-20 md:mt-24' : ''}>
          <h3 className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.25em] text-muted">
            <span>
              <span aria-hidden="true" className="text-accent">
                /{' '}
              </span>
              Earlier experiments
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </h3>
          <ul className="mt-8 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {experiments.map((project, i) => (
              <li key={project._id || project.title || i}>
                <Reveal delay={(i % 2) * 0.08}>
                  <ExperimentCard
                    project={project}
                    number={featured.length + i + 1}
                    onPreview={openPreview}
                  />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AnimatePresence>
        {preview && (
          <ProjectModal
            project={preview.project}
            returnFocusTo={preview.opener}
            onClose={closePreview}
          />
        )}
      </AnimatePresence>
    </Section>
  )
}
