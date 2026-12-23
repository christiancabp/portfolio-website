import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Projects from './Projects'

const content = vi.hoisted(() => ({ current: null }))
vi.mock('../hooks/useContent', () => ({ useContent: () => content.current }))

const CHARLI = {
  _id: 'charli',
  title: 'CHARLI',
  description: 'A home assistant.',
  image: '/images/charli.png',
  projectLink: '/charli',
  tags: ['Python'],
}
const NOVA = {
  _id: 'nova',
  title: 'NovaLife',
  description: 'A calorie tracker.',
  image: '/images/nova.png',
  projectLink: 'https://novalife.example',
  status: 'In development',
  tags: ['Expo'],
}
const SPACE = {
  _id: 'space',
  title: 'Space Assault',
  description: 'An arcade shooter.',
  image: '/images/space.png',
  projectLink: 'https://space-assault.example',
  codeLink: 'https://github.com/someone/space-assault',
  tags: ['Three.js'],
}
const HANGMAN = {
  _id: 'hangman',
  title: 'Hangman 3D',
  description: 'A word game.',
  image: '/images/hangman.png',
  projectLink: 'https://hangman.example',
  codeLink: 'https://github.com/someone/hangman',
  featured: false,
  tags: ['Game'],
}
const SEA = { ...HANGMAN, _id: 'sea', title: 'Raging Sea', projectLink: 'https://sea.example' }

function show(projects, status = 'ready') {
  content.current = { data: projects, status, retry: vi.fn() }
  return render(<Projects />)
}

const card = (title) => screen.getByRole('heading', { name: new RegExp(title) }).closest('article')

beforeEach(() => {
  content.current = null
})

describe('Projects: featured and experiments', () => {
  it('keeps projects without a featured value in the large cards', () => {
    show([CHARLI, NOVA, SPACE])

    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'CHARLI',
      'NovaLife (In development)',
      'Space Assault',
    ])
    expect(screen.queryByText('Earlier experiments')).not.toBeInTheDocument()
  })

  it('moves featured === false projects to a compact "Earlier experiments" row', () => {
    show([CHARLI, NOVA, SPACE, HANGMAN, SEA])

    expect(screen.getByRole('heading', { level: 3, name: 'Earlier experiments' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual([
      'Hangman 3D',
      'Raging Sea',
    ])
    // The row comes after every featured card.
    const featuredGrid = card('Space Assault').parentElement.parentElement
    const row = card('Hangman 3D').closest('ul')
    expect(
      featuredGrid.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('numbers the cards in order, experiments after the featured ones', () => {
    show([CHARLI, HANGMAN, SPACE])

    expect(within(card('CHARLI')).getByText('P/01')).toBeInTheDocument()
    expect(within(card('Space Assault')).getByText('P/02')).toBeInTheDocument()
    expect(within(card('Hangman 3D')).getByText('P/03')).toBeInTheDocument()
  })

  it('gives the full-width row to P/01, not to a trailing odd card', () => {
    show([CHARLI, NOVA, SPACE])

    expect(card('CHARLI').parentElement).toHaveClass('lg:col-span-12')
    expect(card('NovaLife').parentElement).toHaveClass('lg:col-span-7')
    expect(card('Space Assault').parentElement).toHaveClass('lg:col-span-5')
  })

  it('hands loading, error and empty states to ContentState inside the section shell', () => {
    const { unmount } = show(null, 'loading')
    expect(screen.getByRole('heading', { level: 2, name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Loading projects…')
    unmount()

    show([], 'empty')
    expect(screen.getByText('No projects to show yet.')).toBeInTheDocument()
  })
})

describe('Projects: card semantics', () => {
  it('leaves the article a plain container: no role, no tab stop, no click target', () => {
    show([CHARLI, NOVA, SPACE, HANGMAN])

    for (const article of screen.getAllByRole('article')) {
      expect(article).not.toHaveAttribute('role')
      expect(article).not.toHaveAttribute('tabindex')
    }
  })

  it('never nests a link or button inside another control', () => {
    show([CHARLI, NOVA, SPACE, HANGMAN])

    const controls = document.querySelectorAll('#projects a, #projects button')
    expect(controls.length).toBeGreaterThan(0)
    for (const control of controls) {
      expect(control.querySelector('a, button, [role="button"], [tabindex]')).toBeNull()
    }
  })

  it('makes a demo cover a real button, with the code and site links beside it', () => {
    show([CHARLI, NOVA, SPACE])
    const space = within(card('Space Assault'))

    const preview = space.getByRole('button', { name: 'Open live preview of Space Assault' })
    expect(preview).toHaveAttribute('type', 'button')
    expect(preview).toHaveAttribute('data-cursor', 'play')
    expect(preview).toHaveTextContent('live preview')

    const code = space.getByRole('link', { name: /Space Assault source code/ })
    expect(code).toHaveAttribute('href', SPACE.codeLink)
    expect(code).not.toHaveAttribute('data-cursor')
    expect(preview).not.toContainElement(code)
    expect(space.getByRole('link', { name: /Space Assault live site/ })).toHaveAttribute(
      'href',
      SPACE.projectLink,
    )
  })

  it('makes a case-study cover a real link, so it opens in a new tab like any other', () => {
    show([CHARLI, NOVA, SPACE])

    const link = within(card('CHARLI')).getByRole('link', { name: 'Read the CHARLI case study' })
    // The stored path has no trailing slash; the link uses the canonical URL.
    expect(link).toHaveAttribute('href', '/charli/')
    expect(link).not.toHaveAttribute('target')
    expect(within(card('CHARLI')).queryByRole('button')).not.toBeInTheDocument()
  })

  it('draws the CHARLI cover in code, as decoration inside the card link', () => {
    show([CHARLI, SPACE])

    const link = within(card('CHARLI')).getByRole('link', { name: 'Read the CHARLI case study' })
    const cover = link.querySelector('.ccb-root')
    expect(cover).toHaveAttribute('aria-hidden', 'true')
    // No screenshot for this card, and nothing focusable inside its link.
    expect(link.querySelector('img')).toBeNull()
    expect(cover.querySelector('a, button, input, [tabindex]')).toBeNull()
    // The wordmark is six plain letters; the demo lines come from the case study.
    expect(cover.querySelector('.ccb-name')).toHaveTextContent('CHARLI')
    // Every other project keeps its image.
    const demo = within(card('Space Assault')).getByRole('button', {
      name: 'Open live preview of Space Assault',
    })
    expect(demo.querySelector('img')).not.toBeNull()
  })

  it('shows a status badge and does not call that project a live preview', () => {
    show([CHARLI, NOVA, SPACE])
    const nova = within(card('NovaLife'))

    expect(nova.getAllByText('In development').length).toBeGreaterThan(0)
    const visit = nova.getByRole('link', {
      name: 'Visit the NovaLife site (In development, opens in a new tab)',
    })
    expect(visit).toHaveAttribute('href', NOVA.projectLink)
    expect(visit).toHaveAttribute('target', '_blank')
    expect(visit).toHaveTextContent('visit site')
    expect(nova.queryByText('live preview')).not.toBeInTheDocument()
    expect(nova.queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps pointer-only duplicates of a control out of the tab order and the a11y tree', () => {
    show([CHARLI, NOVA, SPACE, HANGMAN])

    const duplicates = document.querySelectorAll('#projects [aria-hidden="true"][tabindex="-1"]')
    // CHARLI and NovaLife arrows (same place as their covers) and the Hangman thumbnail.
    expect(duplicates).toHaveLength(3)
    // Every card still has exactly one named main control.
    expect(
      within(card('Hangman 3D')).getAllByRole('button', {
        name: 'Open live preview of Hangman 3D',
      }),
    ).toHaveLength(1)
    expect(within(card('Hangman 3D')).getByRole('link', { name: /source code/ })).toHaveAttribute(
      'href',
      HANGMAN.codeLink,
    )
  })

  it('opens the preview from the cover and returns focus to it on Escape', async () => {
    const user = userEvent.setup()
    show([CHARLI, NOVA, SPACE])
    const preview = screen.getByRole('button', { name: 'Open live preview of Space Assault' })

    await user.click(preview)
    expect(screen.getByRole('dialog', { name: 'Space Assault live preview' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close preview' })).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(preview).toHaveFocus()
  })

  it('returns focus to the named control when a thumbnail opened the preview', async () => {
    const user = userEvent.setup()
    show([CHARLI, HANGMAN])
    const thumbnail = card('Hangman 3D').querySelector('button[aria-hidden="true"]')

    await user.click(thumbnail)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    expect(screen.getByRole('button', { name: 'Open live preview of Hangman 3D' })).toHaveFocus()
  })
})
