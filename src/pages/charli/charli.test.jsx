import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import CharliPage from './CharliPage'
import DeepDive from './DeepDive'
import EngineerBrief from './EngineerBrief'
import Horizon from './Horizon'
import Topology from './Topology'
import {
  APPROVAL_PATH,
  DECISIONS,
  ENGINEER_FACTS,
  HORIZON,
  LESSONS,
  NODES,
  PROVENANCE,
  STACK,
} from './content'
import { describeTopology } from './diagram'

// The page's own structure is under test, not the site chrome around it.
vi.mock('../../components/Footer', () => ({ default: () => null }))
vi.mock('../../components/Cursor', () => ({ default: () => null }))
vi.mock('../../components/ScrollProgress', () => ({ default: () => null }))
vi.mock('../../components/ThemeToggle', () => ({ default: () => null }))

describe('DeepDive', () => {
  // Reveal fades blocks in as they scroll into view, which never happens in
  // jsdom, so these check presence in the DOM, not computed opacity.
  it('shows every decision, lesson and stack group without a click', () => {
    render(<DeepDive />)
    for (const d of DECISIONS) {
      expect(screen.getByText(d.title)).toBeInTheDocument()
      expect(screen.getByText(d.body)).toBeInTheDocument()
    }
    for (const l of LESSONS) {
      expect(screen.getByText(l.incident)).toBeInTheDocument()
      expect(screen.getByText(l.rule)).toBeInTheDocument()
    }
    for (const group of STACK) expect(screen.getByText(group.group)).toBeInTheDocument()
  })

  it('is not a disclosure: nothing to expand, nothing collapsed', () => {
    const { container } = render(<DeepDive />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(container.querySelector('[aria-expanded]')).toBeNull()
  })

  it('walks the approval path in order', () => {
    render(<DeepDive />)
    const steps = within(screen.getAllByRole('list')[0]).getAllByRole('listitem')
    expect(
      steps.map((li) => within(li).getByText(/./, { selector: 'p.font-semibold' }).textContent),
    ).toEqual(APPROVAL_PATH.map((s) => s.title))
  })
})

describe('EngineerBrief', () => {
  it('links to the engineering section and shows the facts beside it', () => {
    render(<EngineerBrief />)
    expect(screen.getByRole('link', { name: /how it's built/i })).toHaveAttribute(
      'href',
      '#engineering',
    )
    for (const f of ENGINEER_FACTS) {
      expect(screen.getByText(f.label)).toBeVisible()
      expect(screen.getByText(f.detail)).toBeVisible()
    }
  })

  it('shows both sides of the provenance split', () => {
    render(<EngineerBrief />)
    for (const side of PROVENANCE) {
      const heading = screen.getByRole('heading', { name: side.title })
      const column = heading.parentElement
      for (const item of side.items) expect(within(column).getByText(item.name)).toBeVisible()
    }
  })
})

describe('CharliPage', () => {
  it('puts the engineering section on the page, ahead of the roadmap', () => {
    const { container } = render(<CharliPage />)
    const engineering = container.querySelector('#engineering')
    const horizon = container.querySelector('#horizon')
    expect(within(engineering).getByText(DECISIONS[0].title)).toBeInTheDocument()
    expect(
      engineering.compareDocumentPosition(horizon) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('gives every in-page link a target that exists', () => {
    const { container } = render(<CharliPage />)
    const hashes = [...container.querySelectorAll('a[href^="#"]')].map((a) =>
      a.getAttribute('href'),
    )
    expect(hashes).toEqual(expect.arrayContaining(['#engineering', '#built-on']))
    for (const hash of hashes) expect(container.querySelector(hash), hash).not.toBeNull()
    // The shared footer (mocked out above) links "top" to #hero on every page.
    expect(container.querySelector('#hero')).not.toBeNull()
  })

  it('states the provenance in the hero and never says "from scratch"', () => {
    const { container } = render(<CharliPage />)
    const hero = container.querySelector('main > header')
    expect(hero).toHaveTextContent(/off the shelf: Hermes Agent and Home Assistant/)
    expect(hero).toHaveTextContent(/What I wrote/)
    expect(container).not.toHaveTextContent(/from scratch/i)
  })

  it('keeps its links back to the home page sections', () => {
    const { container } = render(<CharliPage />)
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(expect.arrayContaining(['/', '/#projects', '/#contact']))
  })
})

describe('Topology', () => {
  it('labels planned nodes as planned in the drawing, the description and the legend', () => {
    const { container } = render(<Topology />)
    const planned = NODES.filter((n) => !n.live)
    const diagrams = container.querySelectorAll('svg[role="img"]')
    expect(diagrams).toHaveLength(2)
    for (const svg of diagrams) {
      expect(svg.querySelector('title')).toHaveTextContent(describeTopology())
      const captions = [...svg.querySelectorAll('text')].map((t) => t.textContent)
      expect(captions.filter((c) => c === 'planned')).toHaveLength(planned.length)
      for (const n of planned) expect(captions).not.toContain(n.sub)
      for (const n of NODES.filter((node) => node.live)) expect(captions).toContain(n.sub)
    }
    expect(screen.getByText(/planned, not built yet \(smart glasses\)/)).toBeInTheDocument()
  })
})

describe('Horizon', () => {
  it('tags every stage that is not live as planned', () => {
    render(<Horizon />)
    const tags = screen.getAllByText('planned')
    expect(tags).toHaveLength(HORIZON.filter((s) => !s.live).length)
    const liveHeading = screen.getByText(HORIZON[0].stage)
    expect(liveHeading).not.toHaveTextContent(/planned/)
  })
})
