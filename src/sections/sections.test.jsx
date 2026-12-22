import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryCache } from '../hooks/useSanity'
import { ABOUTS, EDUCATION, EXPERIENCES, SKILLS } from '../lib/queries'
import { fetchQuery } from '../lib/sanity'
import { deferred } from '../test/deferred'
import About from './About'
import Education from './Education'
import Experience from './Experience'
import Skills from './Skills'

const snapshot = vi.hoisted(() => ({}))
vi.mock('virtual:content-snapshot', () => ({ default: snapshot }))
// Keep the real image helpers; only the network call is replaced.
vi.mock('../lib/sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchQuery: vi.fn(),
}))

const EXPERIENCE = [
  {
    role: 'Test Pilot',
    company: 'Acme Rockets',
    companyUrl: 'https://acme.example',
    location: 'Remote',
    startDate: '2022-09-01',
    current: true,
    highlights: ['Flew the first prototype.'],
  },
]

beforeEach(() => {
  for (const key of Object.keys(snapshot)) delete snapshot[key]
  clearQueryCache()
  fetchQuery.mockReset()
  // Production behaviour: no dev fixtures standing in for missing content.
  vi.stubEnv('DEV', false)
})

describe('Experience', () => {
  it('renders snapshot content at once, with no loading or empty state', () => {
    snapshot[EXPERIENCES] = EXPERIENCE
    fetchQuery.mockReturnValue(deferred().promise)

    render(<Experience />)

    expect(screen.getByRole('heading', { name: 'Test Pilot' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Acme Rockets/ })).toHaveAttribute(
      'href',
      'https://acme.example',
    )
    expect(screen.getByText('Sep 2022 → Present')).toBeInTheDocument()
    expect(screen.getByText('Flew the first prototype.')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByText(/to show yet/)).not.toBeInTheDocument()
  })

  it('shows a skeleton, not the empty message, while the request is in flight', async () => {
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    render(<Experience />)

    expect(screen.getByRole('heading', { name: 'Experience' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Loading experience…')
    expect(screen.queryByText('No experience to show yet.')).not.toBeInTheDocument()

    request.resolve(EXPERIENCE)
    expect(await screen.findByRole('heading', { name: 'Test Pilot' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the empty message only when Sanity answered with no entries', async () => {
    fetchQuery.mockResolvedValue([])

    render(<Experience />)

    expect(await screen.findByText('No experience to show yet.')).toBeInTheDocument()
  })

  it('shows a retry prompt when the request fails, and recovers on retry', async () => {
    fetchQuery.mockRejectedValueOnce(new Error('offline'))

    render(<Experience />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("couldn't load experience")
    expect(screen.queryByText('No experience to show yet.')).not.toBeInTheDocument()

    fetchQuery.mockResolvedValue(EXPERIENCE)
    await userEvent.click(within(alert).getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('heading', { name: 'Test Pilot' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Education', () => {
  it('renders the school, the degree line and the dates', () => {
    snapshot[EDUCATION] = [
      {
        school: 'Test University',
        degree: 'B.S.',
        field: 'Rocketry',
        startDate: '2020-09-01',
        endDate: '2024-05-01',
        description: 'Thesis on parachutes.',
      },
    ]
    fetchQuery.mockReturnValue(deferred().promise)

    render(<Education />)

    expect(screen.getByRole('heading', { name: 'Test University' })).toBeInTheDocument()
    expect(screen.getByText('B.S. in Rocketry')).toBeInTheDocument()
    expect(screen.getByText('Sep 2020 → May 2024')).toBeInTheDocument()
    expect(screen.getByText('Thesis on parachutes.')).toBeInTheDocument()
  })

  it('does not say there is no education when the request failed', async () => {
    fetchQuery.mockRejectedValue(new Error('offline'))

    render(<Education />)

    expect(await screen.findByRole('alert')).toHaveTextContent("couldn't load education")
    expect(screen.queryByText('No education to show yet.')).not.toBeInTheDocument()
  })
})

describe('Skills', () => {
  it('groups skills by category in the fixed order, with a count each', () => {
    snapshot[SKILLS] = [
      { name: 'Git', category: 'Tools' },
      { name: 'Node.js', category: 'Backend' },
      { name: 'React', category: 'Frontend' },
      { name: 'CSS', category: 'Frontend' },
    ]
    fetchQuery.mockReturnValue(deferred().promise)

    render(<Skills />)

    const categories = screen.getAllByRole('heading', { level: 3 })
    expect(categories.map((heading) => heading.textContent)).toEqual([
      'Frontend02 tools',
      'Backend01 tools',
      'Tools01 tools',
    ])
    expect(screen.getByText('React')).toBeInTheDocument()
  })

  it('shows the empty message for a list with no usable entries', async () => {
    fetchQuery.mockResolvedValue([null])

    render(<Skills />)

    expect(await screen.findByText('No skills to show yet.')).toBeInTheDocument()
  })
})

describe('About', () => {
  it('keeps its statement and adds no empty message when there are no cards', async () => {
    fetchQuery.mockResolvedValue([])

    render(<About />)

    expect(screen.getByText(/software engineer who cares about/)).toBeInTheDocument()
    expect(screen.getByRole('status')).toBeInTheDocument()
    // Once the (empty) answer is in, the placeholder goes and nothing replaces it.
    await vi.waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
    expect(screen.queryByText(/to show yet/)).not.toBeInTheDocument()
  })

  it('renders a card per entry, with a responsive icon for a Sanity image', () => {
    snapshot[ABOUTS] = [
      {
        title: 'Front-end',
        description: 'Interfaces.',
        image: { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-200x200-png' } },
      },
      { title: 'Back-end', description: 'Services.' },
    ]
    fetchQuery.mockReturnValue(deferred().promise)

    const { container } = render(<About />)

    expect(screen.getByRole('heading', { name: 'Front-end' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Back-end' })).toBeInTheDocument()
    const icons = container.querySelectorAll('img')
    expect(icons).toHaveLength(1)
    expect(icons[0].getAttribute('src')).toContain('auto=format')
    expect(icons[0].getAttribute('srcset')).toMatch(/ 40w, .* 80w, .* 120w$/)
    expect(icons[0]).toHaveAttribute('sizes', '40px')
  })
})
