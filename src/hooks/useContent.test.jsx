import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchQuery } from '../lib/sanity'
import { deferred } from '../test/deferred'
import { useContent } from './useContent'
import { clearQueryCache } from './useSanity'

const snapshot = vi.hoisted(() => ({}))
vi.mock('virtual:content-snapshot', () => ({ default: snapshot }))
vi.mock('../lib/sanity', () => ({ fetchQuery: vi.fn() }))

const QUERY = '*[_type == "work"]'
const OTHER_QUERY = '*[_type == "skill"]'
const FIXTURE = [{ title: 'Fixture project' }]

// Lets a settled request reach the hook.
const settle = () => act(async () => {})

beforeEach(() => {
  for (const key of Object.keys(snapshot)) delete snapshot[key]
  clearQueryCache()
  fetchQuery.mockReset()
  // Production behaviour unless a test asks for the dev fixture fallback.
  vi.stubEnv('DEV', false)
})

describe('useContent with a build-time snapshot', () => {
  it('is ready with the snapshot on the first render, then refreshes in the background', async () => {
    snapshot[QUERY] = [{ title: 'Built' }]
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))

    expect(result.current.status).toBe('ready')
    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBe(snapshot[QUERY])
    expect(fetchQuery).toHaveBeenCalledTimes(1)
    expect(fetchQuery).toHaveBeenCalledWith(QUERY, {})

    // The same content back from Sanity changes nothing, not even the object.
    request.resolve([{ title: 'Built' }])
    await settle()
    expect(result.current.data).toBe(snapshot[QUERY])
    expect(result.current.status).toBe('ready')
  })

  it('swaps in the refreshed content when it differs', async () => {
    snapshot[QUERY] = [{ title: 'Built' }]
    fetchQuery.mockResolvedValue([{ title: 'Published since' }])

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    expect(result.current.data).toEqual([{ title: 'Built' }])

    await settle()
    expect(result.current.data).toEqual([{ title: 'Published since' }])
    expect(result.current.status).toBe('ready')
  })

  it('keeps the snapshot, without an error, when the refresh fails', async () => {
    snapshot[QUERY] = [{ title: 'Built' }]
    fetchQuery.mockRejectedValue(new Error('offline'))

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    await settle()

    expect(result.current.status).toBe('ready')
    expect(result.current.data).toEqual([{ title: 'Built' }])
    expect(result.current.error).toBeNull()
  })

  it('treats an empty snapshot entry as no snapshot and asks Sanity first', async () => {
    snapshot[QUERY] = []
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    expect(result.current.status).toBe('loading')

    request.resolve([{ title: 'Added after the build' }])
    await settle()
    expect(result.current.status).toBe('ready')
  })
})

describe('useContent without a snapshot', () => {
  it('is loading, then ready with the response', async () => {
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    expect(result.current).toMatchObject({ status: 'loading', loading: true, data: null })

    request.resolve([{ title: 'Live' }])
    await settle()
    expect(result.current).toMatchObject({
      status: 'ready',
      loading: false,
      error: null,
      data: [{ title: 'Live' }],
    })
  })

  it('is empty only once a request has succeeded with nothing in it', async () => {
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    expect(result.current.status).toBe('loading')

    request.resolve([])
    await settle()
    expect(result.current.status).toBe('empty')
    expect(result.current.data).toEqual([])
  })

  it('reports an error, and retry fetches again', async () => {
    const failure = new Error('offline')
    fetchQuery.mockRejectedValueOnce(failure)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    await settle()
    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe(failure)

    const second = deferred()
    fetchQuery.mockReturnValue(second.promise)
    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    expect(result.current.error).toBeNull()
    expect(fetchQuery).toHaveBeenCalledTimes(2)

    second.resolve([{ title: 'Live' }])
    await settle()
    expect(result.current.status).toBe('ready')
    expect(result.current.data).toEqual([{ title: 'Live' }])
  })

  it('ignores the response of a request that a retry replaced', async () => {
    const first = deferred()
    const second = deferred()
    fetchQuery.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    act(() => result.current.retry())

    first.resolve([{ title: 'Slow first answer' }])
    await settle()
    expect(result.current.status).toBe('loading')

    second.resolve([{ title: 'Answer to the retry' }])
    await settle()
    expect(result.current.data).toEqual([{ title: 'Answer to the retry' }])
  })

  it('makes one request for a query that several components use', async () => {
    fetchQuery.mockResolvedValue([{ title: 'Live' }])

    const first = renderHook(() => useContent(QUERY, FIXTURE))
    const second = renderHook(() => useContent(QUERY, FIXTURE))
    await settle()
    const late = renderHook(() => useContent(QUERY, FIXTURE))

    expect(fetchQuery).toHaveBeenCalledTimes(1)
    expect(first.result.current.data).toEqual([{ title: 'Live' }])
    expect(second.result.current.data).toBe(first.result.current.data)
    // A component mounting after the answer arrived has it at once.
    expect(late.result.current.status).toBe('ready')
  })

  it('keys params by value, so a new object each render is not a new request', async () => {
    fetchQuery.mockResolvedValue([{ title: 'Live' }])

    const { rerender } = renderHook(() => useContent(QUERY, FIXTURE, { slug: 'a' }))
    rerender()
    await settle()
    rerender()

    expect(fetchQuery).toHaveBeenCalledTimes(1)
    expect(fetchQuery).toHaveBeenCalledWith(QUERY, { slug: 'a' })
  })

  it('does not show a slow response for a query the component has moved on from', async () => {
    const slow = deferred()
    fetchQuery.mockImplementation((query) =>
      query === QUERY ? slow.promise : Promise.resolve([{ name: 'From the second query' }]),
    )

    const { result, rerender } = renderHook(({ query }) => useContent(query, FIXTURE), {
      initialProps: { query: QUERY },
    })
    rerender({ query: OTHER_QUERY })
    await settle()
    expect(result.current.data).toEqual([{ name: 'From the second query' }])

    slow.resolve([{ title: 'From the first query, late' }])
    await settle()
    expect(result.current.data).toEqual([{ name: 'From the second query' }])
  })

  it('takes a response that arrives after unmount without touching the component', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result, unmount } = renderHook(() => useContent(QUERY, FIXTURE))
    const lastRender = result.current
    unmount()
    request.resolve([{ title: 'Late' }])
    await settle()

    expect(result.current).toBe(lastRender)
    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })
})

describe('useContent dev fixtures', () => {
  beforeEach(() => vi.stubEnv('DEV', true))

  it('falls back to the fixture when Sanity is empty, but not while loading', async () => {
    const request = deferred()
    fetchQuery.mockReturnValue(request.promise)

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    expect(result.current).toMatchObject({ status: 'loading', data: null })

    request.resolve([])
    await settle()
    expect(result.current).toMatchObject({ status: 'ready', data: FIXTURE })
  })

  it('falls back to the fixture when Sanity cannot be reached', async () => {
    fetchQuery.mockRejectedValue(new Error('offline'))

    const { result } = renderHook(() => useContent(QUERY, FIXTURE))
    await settle()
    expect(result.current).toMatchObject({ status: 'ready', data: FIXTURE })
  })
})
