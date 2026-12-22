import { describe, expect, it, vi } from 'vitest'
import { fetchQuery, imageSrcSet, imageUrl } from './sanity'

const IMAGE = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-2880x1800-png' } }

function respondWith(response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('fetchQuery', () => {
  it("GETs the query from the project's API CDN and returns the result", async () => {
    const fetchMock = respondWith({ ok: true, json: async () => ({ result: [{ title: 'A' }] }) })

    await expect(fetchQuery('*[_type == "work"]')).resolves.toEqual([{ title: 'A' }])

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.host).toMatch(/\.apicdn\.sanity\.io$/)
    expect(url.pathname).toMatch(/^\/v2024-01-01\/data\/query\//)
    expect(url.searchParams.get('query')).toBe('*[_type == "work"]')
  })

  it('rejects on an HTTP error instead of handing back an error body as content', async () => {
    respondWith({ ok: false, status: 503, json: async () => ({ error: 'unavailable' }) })

    await expect(fetchQuery('*')).rejects.toThrow('HTTP 503')
  })

  it('gives up on a request that never answers', async () => {
    vi.useFakeTimers()
    try {
      vi.stubGlobal(
        'fetch',
        vi.fn(
          (_url, { signal }) =>
            new Promise((_resolve, reject) => {
              signal.addEventListener('abort', () => reject(new Error('aborted')))
            }),
        ),
      )

      const outcome = fetchQuery('*').catch((error) => error.message)
      await vi.advanceTimersByTimeAsync(10000)

      await expect(outcome).resolves.toBe('aborted')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('imageUrl', () => {
  it('asks the image CDN for a modern format at the given width', () => {
    const url = new URL(imageUrl(IMAGE, 800))

    expect(url.host).toBe('cdn.sanity.io')
    expect(url.searchParams.get('w')).toBe('800')
    expect(url.searchParams.get('auto')).toBe('format')
    expect(url.searchParams.get('fit')).toBe('max')
    expect(Number(url.searchParams.get('q'))).toBeGreaterThan(0)
  })

  it('passes a plain URL through and has nothing for a missing image', () => {
    expect(imageUrl('/images/projects/charli.png', 800)).toBe('/images/projects/charli.png')
    expect(imageUrl(null)).toBe('')
  })
})

describe('imageSrcSet', () => {
  it('lists the image once per width with its w descriptor', () => {
    const candidates = imageSrcSet(IMAGE, [480, 1200]).split(', ')

    expect(candidates).toHaveLength(2)
    expect(candidates[0]).toMatch(/[?&]w=480&.* 480w$/)
    expect(candidates[1]).toMatch(/[?&]w=1200&.* 1200w$/)
  })

  it('is empty for a plain URL, which has only one size', () => {
    expect(imageSrcSet('/images/projects/charli.png')).toBe('')
    expect(imageSrcSet(null)).toBe('')
  })
})
