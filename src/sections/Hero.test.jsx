import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ROLES } from '../lib/roles'
import { PROFILE_WITH_RESUME } from '../lib/queries'
import Hero from './Hero'

const content = vi.hoisted(() => ({ current: null, queries: [] }))
vi.mock('../hooks/useContent', () => ({
  useContent: (query) => {
    content.queries.push(query)
    return content.current
  },
}))
// WebGL has nothing to draw on in jsdom.
vi.mock('../components/HalftoneField', () => ({ default: () => null }))

const PROFILE = {
  name: 'Christian Bermeo',
  tagline: 'I build fast, production-ready web and mobile apps, end to end.',
  resumeUrl: 'https://cdn.example/resume.pdf',
  socials: [
    { platform: 'github', url: 'https://github.com/someone' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/someone/' },
  ],
}

const collapse = (text) => text.replace(/\s+/g, ' ').trim()

beforeEach(() => {
  content.current = { data: PROFILE, status: 'ready', retry: () => {} }
  content.queries.length = 0
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} })),
  )
})

describe('Hero', () => {
  it('says who this is in one plain sentence led by the job title', () => {
    render(<Hero />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Software Engineer Christian Bermeo: full-stack since 2022, currently at PCI.',
    )
  })

  it('shows title, depth and employer as a static line, with PCI linked', () => {
    render(<Hero />)

    const line = screen.getByText('full-stack since 2022').closest('p')
    expect(collapse(line.textContent)).toMatch(
      /^Software Engineer\s?·\s?full-stack since 2022\s?·\s?currently at PCI/,
    )
    expect(line).not.toHaveAttribute('aria-hidden')
    expect(within(line).getByRole('link', { name: /PCI/ })).toHaveAttribute(
      'href',
      'https://www.pci.us',
    )
  })

  it('cycles only the agreed roles, with none of the removed words anywhere', () => {
    const { container } = render(<Hero />)
    const text = container.textContent.toLowerCase()

    for (const role of ROLES) expect(text).toContain(role.toLowerCase())
    for (const removed of ['freelancer', 'entrepreneur', 'millionaire', 'software developer']) {
      expect(text).not.toContain(removed)
    }
  })

  it('reads the profile with the exported query, so the build snapshot covers it', () => {
    render(<Hero />)

    expect(content.queries).toEqual([PROFILE_WITH_RESUME])
  })

  it('puts the resume, GitHub and LinkedIn on the first screen as named links', () => {
    render(<Hero />)

    const resume = screen.getByRole('link', { name: /resume/i })
    expect(resume).toHaveAttribute('href', PROFILE.resumeUrl)
    expect(resume).toHaveAccessibleName('resume (PDF, opens in a new tab)')
    expect(screen.getByRole('link', { name: /GitHub profile/ })).toHaveAttribute(
      'href',
      'https://github.com/someone',
    )
    expect(screen.getByRole('link', { name: /LinkedIn profile/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/someone/',
    )
  })

  it.each(['loading', 'error', 'empty'])(
    'still renders the hardcoded headline while the profile is %s',
    (status) => {
      content.current = { data: null, status, retry: () => {} }
      render(<Hero />)

      expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(/Software Engineer/)
      expect(screen.getByText('full-stack since 2022')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /get in touch/ })).toHaveAttribute('href', '#contact')
      expect(screen.getByRole('link', { name: /see the work/ })).toHaveAttribute(
        'href',
        '#projects',
      )
      expect(screen.queryByRole('link', { name: /resume/i })).not.toBeInTheDocument()
    },
  )
})
