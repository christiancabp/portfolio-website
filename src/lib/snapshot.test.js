import { describe, expect, it } from 'vitest'
import { readSnapshot, sameContent, sanityQueryUrl, snapshotQueries } from './snapshot'

const project = { projectId: 'abc123', dataset: 'production' }

describe('sanityQueryUrl', () => {
  it('reads the cached API by default and the live API when asked', () => {
    expect(sanityQueryUrl(project, '*')).toMatch(
      /^https:\/\/abc123\.apicdn\.sanity\.io\/v2024-01-01\/data\/query\/production\?/,
    )
    expect(sanityQueryUrl({ ...project, cdn: false }, '*')).toMatch(
      /^https:\/\/abc123\.api\.sanity\.io\//,
    )
  })

  it('encodes the query, and params as JSON under a $ name', () => {
    const query = '*[_type == "work" && slug == $slug][0]{..., "n": count(tags)}'
    const url = new URL(sanityQueryUrl(project, query, { slug: 'a&b', limit: 3 }))

    expect(url.searchParams.get('query')).toBe(query)
    expect(url.searchParams.get('$slug')).toBe('"a&b"')
    expect(url.searchParams.get('$limit')).toBe('3')
  })
})

describe('snapshotQueries', () => {
  it('takes every string export once and ignores the rest', () => {
    const module = {
      A: '*[_type == "a"]',
      B: '*[_type == "b"]',
      SAME_AS_A: '*[_type == "a"]',
      fn() {},
    }
    expect(snapshotQueries(module)).toEqual(['*[_type == "a"]', '*[_type == "b"]'])
  })
})

describe('readSnapshot', () => {
  it('returns the entry stored under the exact query text', () => {
    const entry = [{ title: 'A' }]
    expect(readSnapshot({ q: entry }, 'q')).toBe(entry)
  })

  it('has nothing for a missing query, an empty entry or no snapshot', () => {
    expect(readSnapshot({}, 'q')).toBeUndefined()
    expect(readSnapshot({ q: [] }, 'q')).toBeUndefined()
    expect(readSnapshot({ q: null }, 'q')).toBeUndefined()
    expect(readSnapshot(undefined, 'q')).toBeUndefined()
    // An inherited property is not a snapshot entry.
    expect(readSnapshot({}, 'toString')).toBeUndefined()
  })
})

describe('sameContent', () => {
  it('compares by value', () => {
    expect(sameContent([{ a: 1, b: [2] }], [{ a: 1, b: [2] }])).toBe(true)
    expect(sameContent([{ a: 1 }], [{ a: 2 }])).toBe(false)
    expect(sameContent(null, [])).toBe(false)
  })
})
