import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ProjectModal from './ProjectModal'

const PROJECT = { title: 'Space Assault', projectLink: 'https://space-assault.example' }

// A page with something focusable before and after the opener, so a trap that
// leaks has somewhere to leak to.
function Page() {
  const [opener, setOpener] = useState(null)
  return (
    <>
      <a href="/before">before</a>
      <button type="button" onClick={(e) => setOpener(e.currentTarget)}>
        open preview
      </button>
      <a href="/after">after</a>
      {opener && (
        <ProjectModal project={PROJECT} returnFocusTo={opener} onClose={() => setOpener(null)} />
      )}
    </>
  )
}

async function openModal() {
  const user = userEvent.setup()
  const view = render(<Page />)
  const opener = screen.getByRole('button', { name: 'open preview' })
  await user.click(opener)
  return { user, opener, ...view }
}

describe('ProjectModal', () => {
  it('is a labelled modal dialog with a visible close button', async () => {
    await openModal()

    const dialog = screen.getByRole('dialog', { name: 'Space Assault live preview' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    const close = screen.getByRole('button', { name: 'Close preview' })
    expect(close).toHaveTextContent('close')
    expect(screen.getByRole('link', { name: 'Open Space Assault in a new tab' })).toHaveAttribute(
      'href',
      PROJECT.projectLink,
    )
  })

  it('moves focus into the dialog when it opens', async () => {
    await openModal()

    expect(screen.getByRole('button', { name: 'Close preview' })).toHaveFocus()
  })

  it('makes the page behind it inert, and restores it on close', async () => {
    const { user, container } = await openModal()

    expect(container.inert).toBe(true)
    expect(screen.getByRole('dialog').closest('[inert]')).toBeNull()

    await user.keyboard('{Escape}')
    expect(container.inert).toBe(false)
  })

  it('keeps Tab and Shift+Tab inside the dialog', async () => {
    const { user } = await openModal()
    const link = screen.getByRole('link', { name: 'Open Space Assault in a new tab' })
    const close = screen.getByRole('button', { name: 'Close preview' })
    const frame = screen.getByTitle('Space Assault live preview')

    await user.tab()
    expect(frame).toHaveFocus()
    await user.tab() // past the last stop: wraps to the first, not out to the page
    expect(link).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(link).toHaveFocus()
    await user.tab({ shift: true }) // before the first stop: wraps to the last
    expect(frame).toHaveFocus()
  })

  it('closes on Escape and hands focus back to the control that opened it', async () => {
    const { user, opener } = await openModal()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('closes from the close button and from a click on the backdrop', async () => {
    const { user, opener } = await openModal()

    await user.click(screen.getByRole('button', { name: 'Close preview' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()

    await user.click(opener)
    await user.click(screen.getByRole('dialog').parentElement)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('locks page scroll while open', async () => {
    const { user } = await openModal()
    expect(document.body.style.overflow).toBe('hidden')

    await user.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
  })

  it('sandboxes the embedded site so it cannot navigate the portfolio away', async () => {
    await openModal()

    const sandbox = screen.getByTitle('Space Assault live preview').getAttribute('sandbox')
    expect(sandbox).toContain('allow-scripts')
    expect(sandbox).not.toContain('allow-top-navigation')
  })
})
