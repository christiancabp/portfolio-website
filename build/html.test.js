// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  EDUCATION,
  EXPERIENCES,
  PROFILE_WITH_RESUME,
  PROJECTS,
  SKILLS,
} from '../src/lib/queries.js'
import {
  charliJsonLd,
  charliStaticHtml,
  contentFromSnapshot,
  escapeHtml,
  homeJsonLd,
  homeStaticHtml,
  metaDescription,
  personJsonLd,
  safeUrl,
  serializeJsonLd,
  shareTitle,
} from './html.js'

const ATTACK = '<img src=x onerror="alert(1)">'

const content = {
  profile: {
    name: 'Ada Example',
    tagline: 'Builds & ships <things>',
    email: 'ada@example.com',
    resumeUrl: 'https://cdn.example/resume.pdf',
    socials: [
      { platform: 'github', url: 'https://github.com/ada' },
      { platform: 'linkedin', url: 'https://www.linkedin.com/in/ada/' },
      { platform: 'evil', url: 'javascript:alert(1)' },
    ],
  },
  experiences: [
    {
      role: 'Engineer',
      company: 'Acme',
      companyUrl: 'https://acme.example',
      location: 'Remote',
      startDate: '2022-09-01',
      current: true,
      highlights: ['Shipped the "big" one', 'Cut load time by half'],
    },
    { role: 'Intern', company: 'Initech', startDate: '2020-06-01', endDate: '2020-09-01' },
  ],
  projects: [
    {
      title: 'Case',
      description: 'A private project.',
      tags: ['Python', 'MCP'],
      projectLink: '/case',
      status: 'In development',
    },
    {
      title: 'Game',
      projectLink: 'https://game.example',
      codeLink: 'https://github.com/ada/game',
    },
  ],
  skills: [
    { name: 'Git', category: 'Tools' },
    { name: 'React', category: 'Frontend' },
  ],
  education: [
    { school: 'Old College', degree: 'A.S.', field: 'Computing', endDate: '2020-05-01' },
    { school: 'New University', degree: 'B.S.', field: 'Computing', endDate: '2031-05-01' },
  ],
}

describe('escapeHtml', () => {
  it('escapes the five characters that can change HTML structure', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    )
    expect(escapeHtml(null)).toBe('')
  })
})

describe('safeUrl', () => {
  it('keeps web, mail and same-site addresses', () => {
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a')
    expect(safeUrl('mailto:a@example.com')).toBe('mailto:a@example.com')
    expect(safeUrl('/charli')).toBe('/charli')
  })

  it('drops anything that could run script or leave the site unannounced', () => {
    expect(safeUrl('javascript:alert(1)')).toBe('')
    expect(safeUrl(' JaVaScRiPt:alert(1)')).toBe('')
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBe('')
    expect(safeUrl('//evil.example')).toBe('')
    expect(safeUrl(undefined)).toBe('')
  })
})

describe('contentFromSnapshot', () => {
  it('reads each piece from the entry for its query', () => {
    const picked = contentFromSnapshot({
      [PROFILE_WITH_RESUME]: { name: 'With resume' },
      [EXPERIENCES]: [{ role: 'Engineer' }],
      [PROJECTS]: [{ title: 'Game' }],
      [SKILLS]: [{ name: 'Git' }],
      [EDUCATION]: [{ school: 'Old College' }],
    })

    expect(picked.profile.name).toBe('With resume')
    expect(picked.experiences).toEqual([{ role: 'Engineer' }])
    expect(picked.projects).toEqual([{ title: 'Game' }])
    expect(picked.skills).toEqual([{ name: 'Git' }])
    expect(picked.education).toEqual([{ school: 'Old College' }])
  })

  it('is empty, not broken, for an empty snapshot', () => {
    expect(contentFromSnapshot({})).toEqual({
      profile: null,
      experiences: [],
      projects: [],
      skills: [],
      education: [],
    })
  })
})

describe('personJsonLd', () => {
  const now = new Date('2026-12-22')

  it('describes the person from the content', () => {
    expect(personJsonLd(content, now)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Ada Example',
      jobTitle: 'Software Engineer',
      url: 'https://cbermeo.com/',
      sameAs: ['https://github.com/ada', 'https://www.linkedin.com/in/ada/'],
      worksFor: { '@type': 'Organization', name: 'Acme', url: 'https://acme.example' },
      alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Old College' }],
    })
  })

  it('claims no employer without a current role and no school before it is finished', () => {
    const person = personJsonLd(
      {
        ...content,
        experiences: [content.experiences[1]],
        education: [content.education[1]],
      },
      now,
    )

    expect(person).not.toHaveProperty('worksFor')
    expect(person).not.toHaveProperty('alumniOf')
  })

  it('still names the person and their profiles when there is no content', () => {
    const person = personJsonLd(contentFromSnapshot({}), now)

    expect(person.name).toBe('Christian Bermeo')
    expect(person.jobTitle).toBe('Software Engineer')
    expect(person.sameAs).toHaveLength(2)
    expect(person).not.toHaveProperty('worksFor')
  })
})

describe('serializeJsonLd', () => {
  it('cannot close the script element or start a comment', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script><!--', ok: 'a & b' })

    expect(json).not.toMatch(/[<>&]/)
    expect(JSON.parse(json)).toEqual({
      name: '</script><script>alert(1)</script><!--',
      ok: 'a & b',
    })
  })
})

describe('homeJsonLd', () => {
  it('describes the site, the profile page and the person as one linked graph', () => {
    const data = homeJsonLd(
      { ...content, profile: { ...content.profile, _updatedAt: '2026-12-22T10:00:00Z' } },
      new Date('2026-12-22'),
    )
    const [website, page, person] = data['@graph']

    expect(data['@context']).toBe('https://schema.org')
    expect(website).toMatchObject({ '@type': 'WebSite', name: 'Christian Bermeo' })
    expect(page).toMatchObject({
      '@type': 'ProfilePage',
      isPartOf: { '@id': website['@id'] },
      mainEntity: { '@id': person['@id'] },
      dateModified: '2026-12-22T10:00:00.000Z',
    })
    expect(person).toMatchObject({ '@type': 'Person', name: 'Ada Example' })
    expect(person).not.toHaveProperty('@context')
  })

  it('leaves out a modified date it does not have', () => {
    const [, page] = homeJsonLd(contentFromSnapshot({}))['@graph']
    expect(page).not.toHaveProperty('dateModified')
  })
})

describe('charliJsonLd', () => {
  it('ties the case study to its author and canonical address', () => {
    expect(charliJsonLd({ headline: 'A title', description: 'A summary.' })).toMatchObject({
      '@type': 'Article',
      headline: 'A title',
      description: 'A summary.',
      mainEntityOfPage: 'https://cbermeo.com/charli/',
      author: { '@type': 'Person', name: 'Christian Bermeo' },
    })
    expect(charliJsonLd()).not.toHaveProperty('description')
  })
})

describe('shareTitle', () => {
  it('reads the og:title of the page', () => {
    expect(shareTitle('<meta property="og:title" content="A &amp; B" />')).toBe('A & B')
    expect(shareTitle('<title>none</title>')).toBe('')
  })
})

describe('homeStaticHtml', () => {
  const html = homeStaticHtml(content)

  it('carries the name, title, tagline and contact links', () => {
    expect(html).toContain('>Ada Example</h1>')
    expect(html).toContain('<strong>Software Engineer</strong>')
    expect(html).toContain('Builds &amp; ships &lt;things&gt;')
    expect(html).toContain('href="mailto:ada@example.com"')
    expect(html).toContain('href="https://cdn.example/resume.pdf"')
    expect(html).toMatch(/href="https:\/\/github\.com\/ada"[^>]*>GitHub</)
    expect(html).toMatch(/href="https:\/\/www\.linkedin\.com\/in\/ada\/"[^>]*>LinkedIn</)
  })

  it('lists experience with dates and highlights', () => {
    expect(html).toMatch(/Engineer · <a href="https:\/\/acme\.example"[^>]*>Acme<\/a>/)
    expect(html).toContain('Sep 2022 → Present · Remote')
    expect(html).toContain('<li>Shipped the &quot;big&quot; one</li>')
    expect(html).toContain('Jun 2020 → Sep 2020')
  })

  it('lists projects with their links, tags and status', () => {
    expect(html).toMatch(/Case <span[^>]*>\(In development\)<\/span>/)
    expect(html).toMatch(/href="\/case\/"[^>]*>Case study</)
    expect(html).toContain('Python, MCP')
    expect(html).toMatch(/href="https:\/\/game\.example"[^>]*>Live site</)
    expect(html).toMatch(/href="https:\/\/github\.com\/ada\/game"[^>]*>Source code</)
  })

  it('lists skills by category and education with the degree line', () => {
    expect(html.indexOf('<strong>Frontend:</strong> React')).toBeGreaterThan(-1)
    expect(html.indexOf('<strong>Frontend:</strong>')).toBeLessThan(
      html.indexOf('<strong>Tools:</strong> Git'),
    )
    expect(html).toContain('>Old College</h3>')
    expect(html).toContain('A.S. in Computing · May 2020')
  })

  it('never writes a script-capable address into an href', () => {
    expect(html).not.toContain('javascript:')
    const hostile = homeStaticHtml({
      ...content,
      projects: [{ title: 'X', projectLink: 'javascript:alert(1)', codeLink: 'data:text/html,x' }],
    })
    expect(hostile).not.toMatch(/javascript:|data:text/)
  })

  it('escapes CMS text in every field it prints', () => {
    const hostile = homeStaticHtml({
      profile: {
        name: ATTACK,
        tagline: ATTACK,
        email: `a@example.com"><script>alert(1)</script>`,
        socials: [{ platform: ATTACK, url: `https://example.com/"onmouseover="alert(1)` }],
      },
      experiences: [
        { role: ATTACK, company: ATTACK, location: ATTACK, highlights: [ATTACK, { not: 'text' }] },
      ],
      projects: [{ title: ATTACK, description: ATTACK, status: ATTACK, tags: [ATTACK] }],
      skills: [{ name: ATTACK, category: ATTACK }],
      education: [{ school: ATTACK, degree: ATTACK, field: ATTACK, description: ATTACK }],
    })

    expect(hostile).not.toContain('<img')
    expect(hostile).not.toContain('<script')
    expect(hostile).not.toMatch(/"\s*onmouseover=/)
    expect(hostile).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
  })

  it('falls back to name, title and links when there is no content', () => {
    const fallback = homeStaticHtml(contentFromSnapshot({}), { resumeHref: '/resume/cv.pdf' })

    expect(fallback).toContain('>Christian Bermeo</h1>')
    expect(fallback).toContain('<strong>Software Engineer</strong>')
    expect(fallback).toContain('href="/resume/cv.pdf"')
    expect(fallback).toMatch(/href="https:\/\/github\.com\/christiancabp"[^>]*>GitHub</)
    expect(fallback).toMatch(/>LinkedIn</)
    expect(fallback).not.toContain('>Experience</h2>')
    expect(fallback).not.toContain('>Projects</h2>')
  })

  it('leaves the resume out when there is none to link', () => {
    expect(homeStaticHtml(contentFromSnapshot({}))).not.toContain('Resume')
  })
})

describe('metaDescription', () => {
  it('reads the description as plain text, whatever the attribute order or quoting', () => {
    const html = `<head><meta charset="UTF-8" />
      <meta
        name="description"
        content="Christian&#39;s &quot;case&quot; study &amp; notes"
      /></head>`
    expect(metaDescription(html)).toBe(`Christian's "case" study & notes`)
    expect(metaDescription(`<meta content='Single quoted' name='description'>`)).toBe(
      'Single quoted',
    )
  })

  it('has nothing for a page without one', () => {
    expect(metaDescription('<head><meta name="author" content="x"></head>')).toBe('')
    expect(metaDescription(undefined)).toBe('')
  })
})

describe('charliStaticHtml', () => {
  const charli = {
    STATS: [{ value: '24/7', label: 'watching the house' }],
    CAPABILITIES: [{ icon: () => null, title: 'Talks', body: 'On chat apps.' }],
    HORIZON: [
      { stage: 'Live now', items: ['One thing', { text: 'Another thing', models: true }] },
      { stage: 'Later', feature: { title: 'Glasses', body: 'Out in the world.' }, items: [] },
    ],
    DECISIONS: [{ title: 'Policy as code', body: 'One policy file.' }],
    LESSONS: [{ incident: 'A monitor lied.', rule: 'Alerts are scripts.' }],
    PROVENANCE: [
      {
        id: 'mine',
        title: 'What I wrote',
        items: [{ name: 'The server', what: 'Guarded tools.' }],
      },
      {
        id: 'shelf',
        title: 'What is off the shelf',
        items: [{ name: 'An agent', what: 'Runs it.' }],
      },
    ],
    STACK: [{ group: 'AI', items: ['MCP', 'Ollama'] }],
  }

  it('summarises the case study from its content module', () => {
    const html = charliStaticHtml(charli, { description: 'A self-hosted assistant.' })

    expect(html).toContain('>C.H.A.R.L.I.</h1>')
    expect(html).toContain('A self-hosted assistant.')
    expect(html).toContain('<strong>24/7</strong> watching the house')
    expect(html).toContain('<strong>Talks</strong>: On chat apps.')
    expect(html).toContain('<li>One thing</li><li>Another thing</li>')
    expect(html).toContain('<strong>Glasses</strong>: Out in the world.')
    expect(html).toContain('<strong>Policy as code</strong>: One policy file.')
    expect(html).toContain('<strong>A monitor lied.</strong> Alerts are scripts.')
    expect(html).toContain('What I wrote</h2>')
    expect(html).toContain('<strong>The server</strong>: Guarded tools.')
    expect(html).toContain('<strong>An agent</strong>: Runs it.')
    expect(html).toContain('<strong>AI:</strong> MCP, Ollama')
    expect(html).toMatch(/<a href="\/"[^>]*>Back to Christian Bermeo&#39;s portfolio<\/a>/)
  })

  it('is a short paragraph with a link home when the module gave nothing', () => {
    const html = charliStaticHtml({}, { description: 'A self-hosted assistant.' })

    expect(html).toContain('>C.H.A.R.L.I.</h1>')
    expect(html).toContain('A self-hosted assistant.')
    expect(html).toContain('href="/"')
    expect(html).not.toContain('<h2')
    expect(html).not.toContain('<ul')
  })

  it('survives exports that changed shape, and escapes what it prints', () => {
    const html = charliStaticHtml(
      {
        STATS: 'not a list',
        CAPABILITIES: [null, 42, { title: ATTACK, body: ATTACK }],
        HORIZON: [{ stage: 'Live now', items: [null, 7, { text: ATTACK }] }, 'nonsense'],
        DECISIONS: { title: 'not a list' },
        LESSONS: [{ incident: 12 }],
        STACK: [{ group: 'AI', items: 'MCP' }],
      },
      { description: ATTACK },
    )

    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
    expect(html).not.toContain('Engineering decisions')
  })
})
