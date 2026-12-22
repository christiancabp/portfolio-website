import { describe, it, expect } from 'vitest'
import { pickContent, resolveContent } from './content'

describe('pickContent', () => {
  it('returns sanity data when present', () => {
    expect(pickContent([{ a: 1 }], ['fix'], true)).toEqual([{ a: 1 }])
  })
  it('falls back to fixture when empty array in dev', () => {
    expect(pickContent([], ['fix'], true)).toEqual(['fix'])
  })
  it('falls back to fixture when null in dev', () => {
    expect(pickContent(null, { x: 1 }, true)).toEqual({ x: 1 })
  })
  it('does NOT use fixture in production', () => {
    expect(pickContent([], ['fix'], false)).toEqual([])
  })
})

describe('resolveContent', () => {
  const fixture = [{ title: 'Fixture' }]
  const idle = { data: null, loading: false, error: null }

  it('is ready with content, whatever else is going on', () => {
    const data = [{ title: 'Live' }]
    expect(resolveContent({ ...idle, data }, fixture, false)).toEqual({ data, status: 'ready' })
    // A background refresh of content already on screen is still "ready".
    expect(resolveContent({ ...idle, data, loading: true }, fixture, false).status).toBe('ready')
  })
  it('is loading, never empty, while the request is in flight', () => {
    expect(resolveContent({ ...idle, loading: true }, fixture, false).status).toBe('loading')
  })
  it('is error, never empty, when the request failed', () => {
    const state = { ...idle, error: new Error('offline') }
    expect(resolveContent(state, fixture, false).status).toBe('error')
  })
  it('is empty when the request succeeded with nothing', () => {
    expect(resolveContent({ ...idle, data: [] }, fixture, false).status).toBe('empty')
    expect(resolveContent(idle, fixture, false).status).toBe('empty')
  })
  it('uses the dev fixture for an empty or failed result, once the request has settled', () => {
    expect(resolveContent({ ...idle, data: [] }, fixture, true)).toEqual({
      data: fixture,
      status: 'ready',
    })
    expect(resolveContent({ ...idle, error: new Error('offline') }, fixture, true).status).toBe(
      'ready',
    )
    expect(resolveContent({ ...idle, loading: true }, fixture, true)).toEqual({
      data: null,
      status: 'loading',
    })
  })
  it('never uses the fixture in production', () => {
    expect(resolveContent({ ...idle, data: [] }, fixture, false).data).toEqual([])
  })
})
