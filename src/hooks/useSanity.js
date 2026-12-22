import { useCallback, useSyncExternalStore } from 'react'
import snapshot from 'virtual:content-snapshot'
import { fetchQuery } from '../lib/sanity'
import { readSnapshot, sameContent } from '../lib/snapshot'

// One entry per query, shared by every component that asks for it: Contact and
// Footer both read the profile, and that is one request, not two. An entry
// outlives the components using it, so a response can never land in a component
// that has unmounted or moved on to another query; it only updates its own entry.
const entries = new Map()

const NO_PARAMS = {}

function entryFor(query, params) {
  const hasParams = Object.keys(params).length > 0
  const key = hasParams ? `${query}\n${JSON.stringify(params)}` : query
  let entry = entries.get(key)
  if (!entry) {
    // Content fetched at build time is on screen from the first paint.
    const seed = hasParams ? undefined : readSnapshot(snapshot, query)
    entry = {
      query,
      params,
      state:
        seed === undefined
          ? { data: null, error: null, loading: true }
          : { data: seed, error: null, loading: false },
      request: null,
      listeners: new Set(),
    }
    entries.set(key, entry)
  }
  return entry
}

function publish(entry, state) {
  entry.state = state
  entry.listeners.forEach((listener) => listener())
}

function load(entry) {
  if (entry.request) return
  const request = fetchQuery(entry.query, entry.params).then(
    (data) => {
      if (entry.request !== request) return // a retry replaced this request
      const { state } = entry
      // A refresh that matches what is already shown changes nothing, so the
      // page does not re-render for it.
      if (state.loading || !sameContent(state.data, data)) {
        publish(entry, { data, error: null, loading: false })
      }
    },
    (error) => {
      if (entry.request !== request) return
      // A failed background refresh keeps the content already on screen.
      if (entry.state.loading) publish(entry, { data: entry.state.data, error, loading: false })
    },
  )
  entry.request = request
}

function reload(entry) {
  entry.request = null
  publish(entry, { data: entry.state.data, error: null, loading: true })
  load(entry)
}

function subscribe(entry, listener) {
  entry.listeners.add(listener)
  load(entry)
  return () => entry.listeners.delete(listener)
}

// For tests: each one starts without requests or results left by the last.
export function clearQueryCache() {
  entries.clear()
}

// For tests: how many mounted components are subscribed to a query.
export function listenerCount(query) {
  return entries.get(query)?.listeners.size ?? 0
}

export function useSanity(query, params = NO_PARAMS) {
  const entry = entryFor(query, params)
  const subscribeToEntry = useCallback((listener) => subscribe(entry, listener), [entry])
  const getState = useCallback(() => entry.state, [entry])
  const state = useSyncExternalStore(subscribeToEntry, getState)
  const retry = useCallback(() => reload(entry), [entry])

  return { data: state.data, error: state.error, loading: state.loading, retry }
}
