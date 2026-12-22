import fs from 'node:fs'
import path from 'node:path'
import { runnerImport } from 'vite'
import * as queries from '../src/lib/queries.js'
import { SANITY_DEFAULTS, sanityQueryUrl, snapshotQueries } from '../src/lib/snapshot.js'
import {
  charliNoscript,
  contentFromSnapshot,
  homeNoscript,
  metaDescription,
  personJsonLd,
  serializeJsonLd,
} from './html.js'

export const VIRTUAL_ID = 'virtual:content-snapshot'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

const FETCH_TIMEOUT_MS = 10000
const CHARLI_CONTENT = 'src/pages/charli/content.js'

/**
 * Runs every query against Sanity's live API and returns { [query]: result }.
 * All or nothing: one failed query rejects, so a page is never built from part
 * of the content.
 */
export async function fetchSnapshot({
  projectId,
  dataset,
  queryList,
  fetchImpl = fetch,
  timeoutMs = FETCH_TIMEOUT_MS,
}) {
  const signal = AbortSignal.timeout(timeoutMs)
  const results = await Promise.all(
    queryList.map(async (query) => {
      const url = sanityQueryUrl({ projectId, dataset, cdn: false }, query)
      const response = await fetchImpl(url, { signal })
      if (!response.ok) throw new Error(`HTTP ${response.status} from Sanity`)
      const body = await response.json()
      return [query, body.result ?? null]
    }),
  )
  return Object.fromEntries(results)
}

// The resume shipped in public/, as a site path, for builds with no profile.
function localResumeHref(publicDir) {
  try {
    const file = fs
      .readdirSync(path.join(publicDir, 'resume'))
      .find((name) => name.toLowerCase().endsWith('.pdf'))
    return file ? `/resume/${encodeURIComponent(file)}` : ''
  } catch {
    return ''
  }
}

/**
 * Vite plugin: content at build time.
 *
 * `vite build` fetches every query in src/lib/queries.js once and
 *  - serves the results as the module 'virtual:content-snapshot', which
 *    useSanity reads so the first paint already has the content, and
 *  - writes a JSON-LD Person block and a <noscript> copy of the content into
 *    the built HTML, for readers that never run the JavaScript.
 *
 * Under `vite` (dev) and Vitest the module is {} and the HTML is untouched, so
 * local work keeps the runtime fetch and its fixture fallback. If Sanity cannot
 * be reached the build still succeeds, with {} and a warning.
 */
export default function contentSnapshot() {
  let config
  let snapshot = {}

  return {
    name: 'content-snapshot',

    configResolved(resolved) {
      config = resolved
    },

    async buildStart() {
      if (config.command !== 'build') return
      try {
        snapshot = await fetchSnapshot({
          projectId: config.env.VITE_SANITY_PROJECT_ID || SANITY_DEFAULTS.projectId,
          dataset: config.env.VITE_SANITY_DATASET || SANITY_DEFAULTS.dataset,
          queryList: snapshotQueries(queries),
        })
      } catch (error) {
        snapshot = {}
        config.logger.warn(
          `[content-snapshot] Could not fetch content from Sanity (${error.message}). ` +
            'Building without it: pages will fetch their content in the browser, and the ' +
            'no-JavaScript fallback will carry only name, title and links.',
        )
      }
    },

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },

    load(id) {
      return id === RESOLVED_ID ? `export default ${JSON.stringify(snapshot)}` : null
    },

    async transformIndexHtml(html, ctx) {
      if (config.command !== 'build') return undefined

      if (ctx.path === '/charli/index.html') {
        // The module is imported only here, by path, so a change that breaks it
        // costs this page its detailed summary rather than failing the build.
        let charli = {}
        try {
          charli = (await runnerImport(path.resolve(config.root, CHARLI_CONTENT))).module
        } catch (error) {
          config.logger.warn(
            `[content-snapshot] Could not read ${CHARLI_CONTENT} (${error.message}); ` +
              'the /charli no-JavaScript fallback will be a short summary.',
          )
        }
        return [
          {
            tag: 'noscript',
            children: charliNoscript(charli, { description: metaDescription(html) }),
            injectTo: 'body-prepend',
          },
        ]
      }

      if (ctx.path !== '/index.html') return undefined

      const content = contentFromSnapshot(snapshot)
      return [
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          children: serializeJsonLd(personJsonLd(content)),
          injectTo: 'head',
        },
        {
          tag: 'noscript',
          children: homeNoscript(content, { resumeHref: localResumeHref(config.publicDir) }),
          injectTo: 'body-prepend',
        },
      ]
    },
  }
}
