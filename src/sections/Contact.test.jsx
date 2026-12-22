import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Contact from './Contact'

vi.mock('../hooks/useContent', () => ({
  useContent: () => ({
    data: {
      email: 'hello@example.com',
      socials: [{ platform: 'github', url: 'https://github.com/someone' }],
    },
    status: 'ready',
    retry: () => {},
  }),
}))

const honeypot = () => document.querySelector('input[name="bot-field"]')

async function fillIn(user) {
  await user.type(screen.getByLabelText(/name/), 'Ada Lovelace')
  await user.type(screen.getByLabelText(/email/), 'ada@example.com')
  await user.type(screen.getByLabelText(/message/), 'Hello there')
}

function okResponse() {
  return new Response('<p>Thank you!</p>', {
    status: 200,
    headers: { 'content-type': 'text/html' },
  })
}

beforeEach(() => {
  // The deployed site's path: in dev the form stops before any request.
  vi.stubEnv('DEV', false)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse()))
})

describe('Contact form honeypot', () => {
  it('is a real field named bot-field that people cannot see, reach or hear', () => {
    render(<Contact />)
    const field = honeypot()

    expect(field).toBeInstanceOf(HTMLInputElement)
    expect(field).toHaveAttribute('tabindex', '-1')
    expect(field).toHaveAttribute('autocomplete', 'off')
    expect(field.closest('[aria-hidden="true"]')).not.toBeNull()
    // Hidden from the accessibility tree: only the three real fields are exposed.
    expect(screen.getAllByRole('textbox')).toHaveLength(3)
  })

  it('names the honeypot on the form the way Netlify reads it', () => {
    render(<Contact />)
    const form = honeypot().closest('form')

    expect(form).toHaveAttribute('name', 'contact')
    expect(form).toHaveAttribute('data-netlify', 'true')
    expect(form).toHaveAttribute('data-netlify-honeypot', 'bot-field')
    expect(form).not.toHaveAttribute('netlify-honeypot')
  })

  it('sends nothing when the honeypot is filled, and still shows the normal success', async () => {
    const user = userEvent.setup()
    render(<Contact />)
    await fillIn(user)
    fireEvent.change(honeypot(), { target: { value: 'https://spam.example' } })

    await user.click(screen.getByRole('button', { name: /send it/ }))

    expect(fetch).not.toHaveBeenCalled()
    expect(await screen.findByText('Thanks! Your message is on its way.')).toBeInTheDocument()
    expect(screen.queryByText(/went wrong/)).not.toBeInTheDocument()
    expect(screen.getByLabelText(/message/)).toHaveValue('')
    expect(honeypot()).toHaveValue('')
  })

  it('posts a person’s message to Netlify with the honeypot field present and empty', async () => {
    const user = userEvent.setup()
    render(<Contact />)
    await fillIn(user)

    await user.click(screen.getByRole('button', { name: /send it/ }))

    expect(await screen.findByText('Thanks! Your message is on its way.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, request] = fetch.mock.calls[0]
    expect(url).toBe('/')
    expect(request.method).toBe('POST')
    expect(Object.fromEntries(new URLSearchParams(request.body))).toEqual({
      'form-name': 'contact',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello there',
      'bot-field': '',
    })
  })

  it('reports a failure when Netlify did not record the submission', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    // The SPA redirect answering with the app shell: a 200 that is not a success.
    fetch.mockResolvedValue(
      new Response('<div id="root"></div>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      }),
    )
    const user = userEvent.setup()
    render(<Contact />)
    await fillIn(user)

    await user.click(screen.getByRole('button', { name: /send it/ }))

    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument()
    expect(screen.getByLabelText(/message/)).toHaveValue('Hello there')
    // The log names the reason and field lengths, never what was typed.
    expect(JSON.stringify(error.mock.calls)).not.toContain('Hello there')
    error.mockRestore()
  })
})

describe('Contact copy', () => {
  it('speaks to someone hiring as well as someone with a project', () => {
    render(<Contact />)

    expect(screen.getByText(/Hiring for a role, have a project/)).toBeInTheDocument()
    expect(screen.queryByText(/make it loud/i)).not.toBeInTheDocument()
  })

  it('offers the email address and labelled profile links', () => {
    render(<Contact />)

    expect(screen.getByRole('link', { name: /hello@example.com/ })).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    )
    expect(screen.getByRole('link', { name: /GitHub profile/ })).toHaveAttribute(
      'href',
      'https://github.com/someone',
    )
  })
})
