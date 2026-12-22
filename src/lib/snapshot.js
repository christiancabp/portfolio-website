import { isEmptyContent } from './content.js'

// What the browser and the build-time snapshot (build/content-snapshot.js) must
// agree on. The build plugin imports this file from Node, so keep it free of
// import.meta.env and DOM APIs.

// projectId is public (not a secret); defaulting it means a build never crashes
// on a missing env var. Override via VITE_SANITY_* when needed.
export const SANITY_DEFAULTS = {
  projectId: '0bxjr1em',
  dataset: 'production',
  apiVersion: 'v2024-01-01',
}

// `cdn: true` is the cached edge the browser reads. The build passes false to
// read the live API, so a deploy right after a publish is not built from cache.
export function sanityQueryUrl({ projectId, dataset, cdn = true }, query, params = {}) {
  const host = cdn ? 'apicdn' : 'api'
  const search = new URLSearchParams({ query })
  for (const [name, value] of Object.entries(params)) {
    search.set(`$${name}`, JSON.stringify(value))
  }
  return `https://${projectId}.${host}.sanity.io/${SANITY_DEFAULTS.apiVersion}/data/query/${dataset}?${search}`
}

// Every string export of src/lib/queries.js is a query the app runs, which is
// why a query written inline in a component would miss the snapshot.
export function snapshotQueries(queriesModule) {
  return [...new Set(Object.values(queriesModule).filter((value) => typeof value === 'string'))]
}

// An empty snapshot entry counts as missing: the page then asks Sanity before
// it tells anyone there is nothing to show.
export function readSnapshot(snapshot, query) {
  if (!snapshot || !Object.hasOwn(snapshot, query)) return undefined
  const value = snapshot[query]
  return isEmptyContent(value) ? undefined : value
}

export function sameContent(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}
