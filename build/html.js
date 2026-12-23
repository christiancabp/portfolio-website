import {
  EDUCATION,
  EXPERIENCES,
  PROFILE_WITH_RESUME,
  PROJECTS,
  SKILLS,
} from '../src/lib/queries.js'
import { formatDateRange, groupByCategory, orderedCategories } from '../src/lib/format.js'
import { caseStudyHref, safeUrl } from '../src/lib/links.js'

// The static HTML written into the built pages for readers that never run the
// JavaScript: a plain rendering of the content, and a JSON-LD description
// of the person. Pure string builders, so they can be unit-tested; everything
// that comes from the CMS is escaped on the way in.

export const SITE = {
  url: 'https://cbermeo.com/',
  name: 'Christian Bermeo',
  jobTitle: 'Software Engineer',
}

// Used only when a build has no content snapshot (Sanity was unreachable).
const FALLBACK_PROFILE = {
  name: SITE.name,
  email: 'hello@cbermeo.com',
  socials: [
    { platform: 'github', url: 'https://github.com/christiancabp' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/christian-bermeo-679023185/' },
  ],
}

const PLATFORM_LABELS = { github: 'GitHub', linkedin: 'LinkedIn', twitter: 'Twitter', x: 'X' }

// Tailwind's reset flattens headings, lists and links to plain text, so the
// fallback carries the few styles that keep it readable. The custom properties
// are the site's tokens; the hex values apply if the stylesheet did not load.
const STYLE = {
  wrap: 'max-width:46rem;margin:0 auto;padding:2.5rem 1.25rem 4rem;line-height:1.6',
  note: 'margin:0 0 2rem;font-size:0.875rem;color:var(--muted,#6b665e)',
  h1: 'margin:0;font-size:2rem;line-height:1.2;font-weight:700',
  h2: 'margin:2.5rem 0 0.75rem;padding-bottom:0.4rem;border-bottom:1px solid var(--border,#d6d0c4);font-size:1.3rem;font-weight:700',
  h3: 'margin:1.5rem 0 0.2rem;font-size:1.05rem;font-weight:700',
  p: 'margin:0.4rem 0',
  muted: 'margin:0.2rem 0;color:var(--muted,#6b665e)',
  list: 'margin:0.5rem 0;padding-left:1.25rem;list-style:disc',
  link: 'color:var(--accent,#c2340a);text-decoration:underline',
}

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  if (value == null) return ''
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])
}

export { safeUrl }

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const list = (value) => (Array.isArray(value) ? value.filter((item) => item != null) : [])

function link(href, label) {
  const url = safeUrl(href)
  if (!url) return escapeHtml(label)
  return `<a href="${escapeHtml(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`
}

function joined(parts, separator = ' · ') {
  return parts.filter(Boolean).join(separator)
}

function section(title, body) {
  return body ? `<section><h2 style="${STYLE.h2}">${escapeHtml(title)}</h2>${body}</section>` : ''
}

function bullets(items) {
  const rows = items.filter(Boolean).map((item) => `<li>${item}</li>`)
  return rows.length ? `<ul style="${STYLE.list}">${rows.join('')}</ul>` : ''
}

// Picks the pieces the static HTML needs out of a snapshot keyed by query text.
export function contentFromSnapshot(snapshot = {}) {
  return {
    profile: snapshot[PROFILE_WITH_RESUME] || null,
    experiences: list(snapshot[EXPERIENCES]),
    projects: list(snapshot[PROJECTS]),
    skills: list(snapshot[SKILLS]),
    education: list(snapshot[EDUCATION]),
  }
}

function socialLinks(profile) {
  return list(profile.socials)
    .filter((social) => safeUrl(social.url))
    .map((social) => {
      const platform = text(social.platform).toLowerCase()
      return {
        label: PLATFORM_LABELS[platform] || text(social.platform) || 'Link',
        url: social.url,
      }
    })
}

export function personJsonLd(content = {}, now = new Date()) {
  const profile = content.profile || FALLBACK_PROFILE
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: text(profile.name) || SITE.name,
    jobTitle: SITE.jobTitle,
    url: SITE.url,
  }

  const sameAs = socialLinks(profile).map((social) => social.url)
  if (sameAs.length) person.sameAs = sameAs

  const current = list(content.experiences).find((item) => item.current && text(item.company))
  if (current) {
    person.worksFor = { '@type': 'Organization', name: text(current.company) }
    const companyUrl = safeUrl(current.companyUrl)
    if (companyUrl) person.worksFor.url = companyUrl
  }

  // "Alumni of" is only true of a school already finished; a degree with an
  // end date still ahead is in progress and is left out.
  const alumniOf = list(content.education)
    .filter((item) => text(item.school) && item.endDate && new Date(item.endDate) <= now)
    .map((item) => ({ '@type': 'CollegeOrUniversity', name: text(item.school) }))
  if (alumniOf.length) person.alumniOf = alumniOf

  return person
}

const PERSON_ID = `${SITE.url}#person`
const WEBSITE_ID = `${SITE.url}#website`

/**
 * The home page's structured data as one graph: the site (the name search
 * engines show for it), the page as a profile of one person, and the person.
 */
export function homeJsonLd(content = {}, now = new Date()) {
  const { '@context': context, ...person } = personJsonLd(content, now)
  const profile = content.profile || {}
  const description = text(profile.bio) || text(profile.tagline)

  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    alternateName: 'cbermeo.com',
  }
  const page = {
    '@type': 'ProfilePage',
    url: SITE.url,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': PERSON_ID },
  }
  const modified = Date.parse(profile._updatedAt)
  if (!Number.isNaN(modified)) page.dateModified = new Date(modified).toISOString()

  return {
    '@context': context,
    '@graph': [website, page, { '@id': PERSON_ID, ...person, ...(description && { description }) }],
  }
}

// The day the case study was first published.
const CHARLI_PUBLISHED = '2026-12-21'

/** The case study's structured data: an article tied to its author. */
export function charliJsonLd({ headline = '', description = '' } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: text(headline) || 'C.H.A.R.L.I.',
    ...(text(description) && { description: text(description) }),
    image: `${SITE.url}og-charli.png`,
    datePublished: CHARLI_PUBLISHED,
    mainEntityOfPage: `${SITE.url}charli/`,
    author: { '@type': 'Person', '@id': PERSON_ID, name: SITE.name, url: SITE.url },
  }
}

// JSON inside a <script> must not be able to close the element or open a
// comment, so the characters that could are written as unicode escapes.
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

function experienceHtml(item) {
  const company = text(item.company)
  const heading = joined([escapeHtml(text(item.role)), company && link(item.companyUrl, company)])
  if (!heading) return ''
  const meta = joined([
    formatDateRange(item.startDate, item.endDate, item.current),
    text(item.location),
  ])
  return `<article><h3 style="${STYLE.h3}">${heading}</h3>${
    meta ? `<p style="${STYLE.muted}">${escapeHtml(meta)}</p>` : ''
  }${bullets(list(item.highlights).map((highlight) => escapeHtml(text(highlight))))}</article>`
}

function projectHtml(item) {
  const title = text(item.title)
  if (!title) return ''
  const status = text(item.status)
  const tags = list(item.tags).map(text).filter(Boolean)
  const projectLink = caseStudyHref(item.projectLink)
  const links = joined([
    projectLink && link(projectLink, projectLink.startsWith('/') ? 'Case study' : 'Live site'),
    safeUrl(item.codeLink) && link(item.codeLink, 'Source code'),
  ])
  return `<article><h3 style="${STYLE.h3}">${escapeHtml(title)}${
    status ? ` <span style="font-weight:400">(${escapeHtml(status)})</span>` : ''
  }</h3>${
    text(item.description) ? `<p style="${STYLE.p}">${escapeHtml(text(item.description))}</p>` : ''
  }${tags.length ? `<p style="${STYLE.muted}">${escapeHtml(tags.join(', '))}</p>` : ''}${
    links ? `<p style="${STYLE.p}">${links}</p>` : ''
  }</article>`
}

function educationHtml(item) {
  const school = text(item.school)
  if (!school) return ''
  const degree = joined([text(item.degree), text(item.field)], ' in ')
  const meta = joined([degree, formatDateRange(item.startDate, item.endDate, false)])
  return `<article><h3 style="${STYLE.h3}">${escapeHtml(school)}</h3>${
    meta ? `<p style="${STYLE.muted}">${escapeHtml(meta)}</p>` : ''
  }${
    text(item.description) ? `<p style="${STYLE.p}">${escapeHtml(text(item.description))}</p>` : ''
  }</article>`
}

function skillsHtml(skills) {
  const groups = groupByCategory(skills)
  return bullets(
    orderedCategories(groups).map((category) => {
      const names = groups[category].map((skill) => text(skill.name)).filter(Boolean)
      return names.length
        ? `<strong>${escapeHtml(category)}:</strong> ${escapeHtml(names.join(', '))}`
        : ''
    }),
  )
}

/**
 * The home page's static copy: the page's content as plain,
 * semantic markup. With no content it falls back to name, title and links.
 * `resumeHref` is the resume to link when the profile carries none.
 */
export function homeStaticHtml(content = {}, { resumeHref = '' } = {}) {
  const profile = content.profile || FALLBACK_PROFILE
  const email = text(profile.email)
  const resume = safeUrl(profile.resumeUrl) || safeUrl(resumeHref)
  const contactLinks = joined([
    email && link(`mailto:${email}`, email),
    resume && link(resume, 'Resume (PDF)'),
    ...socialLinks(profile).map((social) => link(social.url, social.label)),
  ])

  // The note is for a browser with scripting off; a reader that only fetches
  // the HTML (and drops <noscript>) starts at the name instead.
  return `<div style="${STYLE.wrap}">
<noscript><p style="${STYLE.note}">The interactive version of this site needs JavaScript. Its content follows as plain text.</p></noscript>
<header>
<h1 style="${STYLE.h1}">${escapeHtml(text(profile.name) || SITE.name)}</h1>
<p style="${STYLE.p}"><strong>${escapeHtml(SITE.jobTitle)}</strong></p>
${text(profile.tagline) ? `<p style="${STYLE.p}">${escapeHtml(text(profile.tagline))}</p>` : ''}
${contactLinks ? `<p style="${STYLE.p}">${contactLinks}</p>` : ''}
</header>
${section('Experience', list(content.experiences).map(experienceHtml).join(''))}
${section('Projects', list(content.projects).map(projectHtml).join(''))}
${section('Skills', skillsHtml(list(content.skills)))}
${section('Education', list(content.education).map(educationHtml).join(''))}
${section('Contact', email ? `<p style="${STYLE.p}">${link(`mailto:${email}`, email)}</p>` : '')}
</div>`
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? match
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10)
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
  })
}

// The content of one of the page's own meta tags, as plain text.
function metaContent(html, attribute, value) {
  const tag = new RegExp(`<meta\\b[^>]*\\b${attribute}=["']${value}["'][^>]*>`, 'i').exec(
    html || '',
  )
  const content = tag && /\bcontent="([^"]*)"|\bcontent='([^']*)'/i.exec(tag[0])
  return content ? decodeEntities(content[1] ?? content[2]).trim() : ''
}

// The page's own description. It was written for the public, so it is safe to
// repeat as the summary's opening line.
export function metaDescription(html) {
  return metaContent(html, 'name', 'description')
}

// The page's share title (og:title), used as the case study's headline.
export function shareTitle(html) {
  return metaContent(html, 'property', 'og:title')
}

function titledList(items, titleKey, bodyKey) {
  return bullets(
    list(items).map((item) => {
      const title = text(item[titleKey])
      const body = text(item[bodyKey])
      if (!title && !body) return ''
      // A title that is already a full sentence is followed by a space, not ": ".
      const separator = /[.!?]$/.test(title) ? ' ' : ': '
      return joined([title && `<strong>${escapeHtml(title)}</strong>`, escapeHtml(body)], separator)
    }),
  )
}

/**
 * The /charli page's static copy, built from that page's content module.
 * Every export is optional and checked before use: the module belongs to the
 * page, not to the build, and may change shape. With nothing usable, what is
 * left is a short paragraph and a link home.
 */
export function charliStaticHtml(charli = {}, { description = '' } = {}) {
  const stats = bullets(
    list(charli.STATS).map((stat) => {
      const value = text(stat.value)
      const label = text(stat.label)
      return value && label ? `<strong>${escapeHtml(value)}</strong> ${escapeHtml(label)}` : ''
    }),
  )
  const roadmap = list(charli.HORIZON)
    .map((stage) => {
      const feature = stage.feature || {}
      const items = bullets([
        joined(
          [
            text(feature.title) && `<strong>${escapeHtml(text(feature.title))}</strong>`,
            escapeHtml(text(feature.body)),
          ],
          ': ',
        ),
        ...list(stage.items).map((item) =>
          escapeHtml(text(typeof item === 'string' ? item : item.text)),
        ),
      ])
      return text(stage.stage) && items
        ? `<h3 style="${STYLE.h3}">${escapeHtml(text(stage.stage))}</h3>${items}`
        : ''
    })
    .join('')
  const stack = bullets(
    list(charli.STACK).map((group) => {
      const items = list(group.items).map(text).filter(Boolean)
      return text(group.group) && items.length
        ? `<strong>${escapeHtml(text(group.group))}:</strong> ${escapeHtml(items.join(', '))}`
        : ''
    }),
  )

  // What was written for this project and what is an off-the-shelf product.
  const provenance = list(charli.PROVENANCE)
    .map((group) => section(text(group.title), titledList(group.items, 'name', 'what')))
    .join('\n')

  const sections = [
    stats,
    provenance,
    section('What it does', titledList(charli.CAPABILITIES, 'title', 'body')),
    section('Roadmap', roadmap),
    section('Engineering decisions', titledList(charli.DECISIONS, 'title', 'body')),
    section(
      'Incidents and the rules that came out of them',
      titledList(charli.LESSONS, 'incident', 'rule'),
    ),
    section('Stack', stack),
  ].join('\n')

  return `<div style="${STYLE.wrap}">
<noscript><p style="${STYLE.note}">The interactive version of this case study needs JavaScript. ${
    sections.trim() ? 'Its content follows as plain text.' : ''
  }</p></noscript>
<h1 style="${STYLE.h1}">C.H.A.R.L.I.</h1>
<p style="${STYLE.muted}">A case study by ${escapeHtml(SITE.name)}</p>
${text(description) ? `<p style="${STYLE.p}">${escapeHtml(text(description))}</p>` : ''}
${sections}
<p style="margin:2.5rem 0 0">${link('/', `Back to ${SITE.name}'s portfolio`)}</p>
</div>`
}
