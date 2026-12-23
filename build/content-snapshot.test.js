// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import * as queries from '../src/lib/queries.js'
import { snapshotQueries } from '../src/lib/snapshot.js'
import contentSnapshot, { fetchSnapshot, VIRTUAL_ID } from './content-snapshot.js'

const target = { projectId: 'abc123', dataset: 'production' }

describe('fetchSnapshot', () => {
  it('asks the live API for each query and keys the results by query text', async () => {
    const fetchImpl = vi.fn(async (url) => ({
      ok: true,
      json: async () => ({ result: [new URL(url).searchParams.get('query')] }),
    }))

    const snapshot = await fetchSnapshot({ ...target, queryList: ['*[a]', '*[b]'], fetchImpl })

    expect(snapshot).toEqual({ '*[a]': ['*[a]'], '*[b]': ['*[b]'] })
    expect(fetchImpl).toHaveBeenCalledTimes(2)
    for (const [url, options] of fetchImpl.mock.calls) {
      expect(new URL(url).host).toBe('abc123.api.sanity.io')
      expect(options.signal).toBeInstanceOf(AbortSignal)
    }
  })

  it('stores null for a query with no result', async () => {
    const fetchImpl = async () => ({ ok: true, json: async () => ({}) })
    await expect(fetchSnapshot({ ...target, queryList: ['*[a]'], fetchImpl })).resolves.toEqual({
      '*[a]': null,
    })
  })

  it('rejects as a whole when any one query fails', async () => {
    const fetchImpl = async (url) =>
      new URL(url).searchParams.get('query') === '*[b]'
        ? { ok: false, status: 500 }
        : { ok: true, json: async () => ({ result: [] }) }

    await expect(
      fetchSnapshot({ ...target, queryList: ['*[a]', '*[b]'], fetchImpl }),
    ).rejects.toThrow('HTTP 500')
  })

  it('gives up when Sanity does not answer in time', async () => {
    const fetchImpl = (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason))
      })

    await expect(
      fetchSnapshot({ ...target, queryList: ['*[a]'], fetchImpl, timeoutMs: 20 }),
    ).rejects.toThrow()
  })
})

describe('the queries the snapshot covers', () => {
  it('include the profile query the hero uses for the resume link', () => {
    const covered = snapshotQueries(queries)

    expect(covered).toContain(queries.PROFILE_WITH_RESUME)
    expect(covered).toContain(queries.PROJECTS)
    expect(covered).toHaveLength(Object.keys(queries).length)
  })
})

describe('contentSnapshot plugin', () => {
  function configured(command, env = {}) {
    const logger = { warn: vi.fn() }
    const plugin = contentSnapshot()
    plugin.configResolved({ command, env, logger, root: '/nowhere', publicDir: '/nowhere/public' })
    return { plugin, logger }
  }

  it('resolves only its own module id', () => {
    const { plugin } = configured('serve')

    expect(plugin.resolveId(VIRTUAL_ID)).toBe(`\0${VIRTUAL_ID}`)
    expect(plugin.resolveId('./something-else.js')).toBeNull()
    expect(plugin.load('/src/main.jsx')).toBeNull()
  })

  it('serves an empty snapshot and leaves the HTML alone outside a build', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { plugin } = configured('serve')

    await plugin.buildStart()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(plugin.load(`\0${VIRTUAL_ID}`)).toBe('export default {}')
    await expect(
      plugin.transformIndexHtml('<html></html>', { path: '/index.html' }),
    ).resolves.toBeUndefined()
  })

  it('builds with the content when Sanity answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        const query = new URL(url).searchParams.get('query')
        const result = query === queries.PROFILE_WITH_RESUME ? { name: 'Ada <Example>' } : []
        return { ok: true, json: async () => ({ result }) }
      }),
    )
    const { plugin, logger } = configured('build', { VITE_SANITY_PROJECT_ID: 'zzz999' })

    await plugin.buildStart()

    expect(new URL(fetch.mock.calls[0][0]).host).toBe('zzz999.api.sanity.io')
    expect(logger.warn).not.toHaveBeenCalled()
    const module = plugin.load(`\0${VIRTUAL_ID}`)
    expect(JSON.parse(module.replace('export default ', ''))[queries.PROFILE_WITH_RESUME]).toEqual({
      name: 'Ada <Example>',
    })

    const shell = '<html><head></head><body><div id="root"></div></body></html>'
    const { html, tags } = await plugin.transformIndexHtml(shell, { path: '/index.html' })
    const jsonLd = tags.find((tag) => tag.attrs?.type === 'application/ld+json')
    expect(jsonLd).toMatchObject({
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      injectTo: 'head',
    })
    const graph = JSON.parse(jsonLd.children)['@graph']
    expect(graph.map((node) => node['@type'])).toEqual(['WebSite', 'ProfilePage', 'Person'])
    expect(graph[2].name).toBe('Ada <Example>')
    expect(jsonLd.children).not.toContain('<')
    // The copy is real markup inside #root, where readers without JavaScript
    // find it, and a head script plus one rule hide it for everyone else.
    expect(html).toMatch(/<div id="root"><div data-static>.*Ada &lt;Example&gt;.*<\/div><\/div>/s)
    // Only the one-line "needs JavaScript" note is in a <noscript>, never the content.
    expect(html.replace(/<noscript>.*?<\/noscript>/gs, '')).toContain('Ada &lt;Example&gt;')
    expect(tags.slice(0, 2)).toEqual([
      {
        tag: 'script',
        children: "document.documentElement.classList.add('js')",
        injectTo: 'head-prepend',
      },
      { tag: 'style', children: 'html.js [data-static]{display:none}', injectTo: 'head-prepend' },
    ])
  })

  it('still builds, with one warning and the static fallback, when Sanity is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('getaddrinfo ENOTFOUND')))
    const { plugin, logger } = configured('build')

    await expect(plugin.buildStart()).resolves.toBeUndefined()

    expect(logger.warn).toHaveBeenCalledTimes(1)
    expect(logger.warn.mock.calls[0][0]).toContain('getaddrinfo ENOTFOUND')
    expect(plugin.load(`\0${VIRTUAL_ID}`)).toBe('export default {}')
    // A shell without the expected #root still gets the copy, in a <noscript>.
    const tags = await plugin.transformIndexHtml('<html></html>', { path: '/index.html' })
    expect(tags.map((tag) => tag.tag)).toEqual(['script', 'noscript'])
    expect(tags[1].children).toContain('Christian Bermeo')
  })

  it('adds nothing to a page it does not know', async () => {
    const { plugin } = configured('build')
    await expect(
      plugin.transformIndexHtml('<html></html>', { path: '/other/index.html' }),
    ).resolves.toBeUndefined()
  })
})
