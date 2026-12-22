import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ContentState from './ContentState'

describe('ContentState', () => {
  it('announces loading without claiming there is nothing to show', () => {
    render(<ContentState status="loading" noun="projects" />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading projects…')
    expect(screen.queryByText(/to show yet/)).not.toBeInTheDocument()
  })

  it('says the content could not be loaded and offers a retry', async () => {
    const onRetry = vi.fn()
    render(<ContentState status="error" noun="experience" onRetry={onRetry} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent("couldn't load experience")
    // A failed request is not evidence that there is no experience.
    expect(alert).not.toHaveTextContent(/no experience/i)

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('leaves the retry button out when there is nothing to retry with', () => {
    render(<ContentState status="error" noun="experience" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says there is nothing yet for an empty result', () => {
    render(<ContentState status="empty" noun="skills" />)
    expect(screen.getByText('No skills to show yet.')).toBeInTheDocument()
  })

  it('renders nothing when the content is ready', () => {
    const { container } = render(<ContentState status="ready" noun="skills" />)
    expect(container).toBeEmptyDOMElement()
  })
})
