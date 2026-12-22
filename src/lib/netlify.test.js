import { describe, it, expect } from 'vitest'
import { encode, summarizeFields, diagnoseResponse, isBotSubmission } from './netlify'

describe('encode', () => {
  it('url-encodes form fields', () => {
    expect(encode({ 'form-name': 'contact', name: 'Ada L', email: 'a@b.co' })).toBe(
      'form-name=contact&name=Ada%20L&email=a%40b.co',
    )
  })

  it('carries the honeypot field like any other', () => {
    expect(encode({ 'form-name': 'contact', 'bot-field': '' })).toBe('form-name=contact&bot-field=')
  })
})

describe('isBotSubmission', () => {
  it('passes a submission with the honeypot left empty', () => {
    expect(isBotSubmission({ name: 'Ada', 'bot-field': '' })).toBe(false)
    expect(isBotSubmission({ name: 'Ada' })).toBe(false)
    expect(isBotSubmission(null)).toBe(false)
  })

  it('flags a submission with the honeypot filled in', () => {
    expect(isBotSubmission({ name: 'Ada', 'bot-field': 'http://spam.example' })).toBe(true)
  })
})

describe('summarizeFields', () => {
  it('reports lengths, never values', () => {
    expect(summarizeFields({ name: 'Ada', message: 'secret', 'bot-field': '' })).toEqual({
      name: 3,
      message: 6,
      'bot-field': 0,
    })
  })

  it('tolerates missing input', () => {
    expect(summarizeFields(null)).toEqual({})
  })
})

describe('diagnoseResponse', () => {
  it('flags a missing form on 404', () => {
    const r = diagnoseResponse({ status: 404 })
    expect(r).toMatchObject({ ok: false, reason: 'form-not-found' })
    expect(r.message).toMatch(/form detection/i)
  })

  it('flags 405 as static hosting', () => {
    const r = diagnoseResponse({ status: 405 })
    expect(r).toMatchObject({ ok: false, reason: 'static-hosting' })
    expect(r.message).toMatch(/static hosting/i)
  })

  it('catches a 200 that is really the SPA shell', () => {
    const r = diagnoseResponse({
      status: 200,
      contentType: 'text/html; charset=UTF-8',
      body: '<!doctype html><div id="root"></div>',
    })
    expect(r).toMatchObject({ ok: false, reason: 'app-shell' })
  })

  it('treats a plain 2xx as accepted', () => {
    expect(
      diagnoseResponse({ status: 200, contentType: 'text/html', body: '<p>Thank you!</p>' }),
    ).toEqual({ ok: true, reason: 'accepted', message: 'Accepted by Netlify Forms.' })
  })

  it('reports a server error and any other status as failures', () => {
    expect(diagnoseResponse({ status: 503 })).toMatchObject({ ok: false, reason: 'server-error' })
    expect(diagnoseResponse({ status: 302 })).toMatchObject({
      ok: false,
      reason: 'unexpected-status',
    })
  })
})
