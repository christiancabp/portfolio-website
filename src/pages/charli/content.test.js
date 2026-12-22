import { describe, it, expect } from 'vitest'
import {
  APPROVAL_PATH,
  CAPABILITIES,
  APPS,
  CHANNELS,
  CHAT,
  DECISIONS,
  ENGINEER_FACTS,
  FACTS,
  HORIZON,
  HUB_FEATURES,
  HUB_STATES,
  LESSONS,
  NODES,
  POLICY_TIERS,
  PROVENANCE,
  STACK,
  STATS,
} from './content'

const stat = (label) => STATS.find((s) => s.label.includes(label))
const fact = (label) => ENGINEER_FACTS.find((f) => f.label.includes(label))
const textOf = (item) => (typeof item === 'string' ? item : item.text)

describe('counts on the page come from its data', () => {
  it('counts the chat apps it names, everywhere it names them', () => {
    expect(stat('chat apps').value).toBe(String(APPS.length))
    for (const app of APPS) expect(textOf(HORIZON[0].items[0])).toContain(app)
    const places = [
      CAPABILITIES[0].body,
      NODES.find((n) => n.id === 'phones').sub,
      textOf(HORIZON[0].items[0]),
    ]
    for (const place of places) {
      for (const channel of CHANNELS) expect(place).toContain(channel)
    }
  })

  it('quotes each headline figure from FACTS', () => {
    expect(stat('live since').value).toBe(FACTS.liveSince)
    expect(stat('tests').value).toBe(FACTS.tests)
    expect(fact('suites').value).toBe(String(FACTS.suites))
    expect(fact('suites').detail).toContain(FACTS.tests)
    expect(fact('rules').value).toBe(String(LESSONS.length))
    expect(fact('rules').detail).toContain(FACTS.conflictErrors)
    expect(fact('tiers').value).toBe(String(POLICY_TIERS.length))

    const ci = DECISIONS.find((d) => d.title.startsWith('Tested'))
    expect(ci.body).toContain(`${FACTS.suites} suites`)
    expect(LESSONS.some((l) => l.incident.includes(FACTS.conflictErrors))).toBe(true)
  })

  it('names every policy tier wherever the tiers are described', () => {
    const places = [
      fact('tiers').detail,
      DECISIONS[0].body,
      PROVENANCE[0].items.find((i) => i.name === 'The policy file').what,
      APPROVAL_PATH[1].body,
    ]
    for (const place of places) {
      for (const tier of POLICY_TIERS) expect(place).toContain(tier)
    }
  })

  it('keeps the shapes the build-time noscript rendering reads', () => {
    for (const s of STATS)
      expect(s).toEqual({ value: expect.any(String), label: expect.any(String) })
    for (const d of DECISIONS) expect(Object.keys(d)).toEqual(['title', 'body'])
    for (const l of LESSONS) expect(Object.keys(l)).toEqual(['incident', 'rule'])
    for (const g of STACK) expect(Object.keys(g)).toEqual(['group', 'items'])
  })
})

describe('provenance', () => {
  const [mine, shelf] = PROVENANCE

  it('splits into what was written and what is off the shelf, with nothing on both sides', () => {
    expect(PROVENANCE.map((p) => p.id)).toEqual(['mine', 'shelf'])
    const names = (side) => side.items.map((i) => i.name)
    expect(names(mine).filter((n) => names(shelf).includes(n))).toEqual([])
  })

  it('lists only off-the-shelf parts that the stack also names', () => {
    const stack = STACK.flatMap((g) => g.items)
    const parts = shelf.items.flatMap((i) => i.name.split(/\s*[+,]\s*/))
    expect(parts.filter((p) => !stack.includes(p))).toEqual([])
  })

  it('never calls the project built from scratch', () => {
    const everything = JSON.stringify({ PROVENANCE, DECISIONS, CAPABILITIES, HORIZON })
    expect(everything).not.toMatch(/from scratch/i)
  })
})

describe('live versus planned', () => {
  it('has one live roadmap stage, and it comes first', () => {
    expect(HORIZON.map((s) => Boolean(s.live))).toEqual([true, false, false])
  })

  it('keeps anything the diagram marks as planned out of the live stage', () => {
    const planned = NODES.filter((n) => !n.live)
    expect(planned.map((n) => n.id)).toEqual(['glasses'])
    const live = HORIZON[0].items.map(textOf).join(' ')
    expect(live).not.toMatch(/glasses/i)
    const later = JSON.stringify(HORIZON.slice(1))
    expect(later).toMatch(/glasses/i)
  })

  it('does not present the planned wake word as live', () => {
    const planned = HORIZON.slice(1).flatMap((s) => s.items.map(textOf))
    expect(planned.some((t) => t.includes('wake word'))).toBe(true)
    const live = JSON.stringify([NODES, HUB_STATES, HUB_FEATURES, HORIZON[0]])
    expect(live).not.toMatch(/hey charli/i)
  })
})

describe('public-safe demo', () => {
  it('does not say where a camera is', () => {
    const script = CHAT.map((m) => m.text).join(' ')
    expect(script).not.toMatch(/\b(front|back|side|porch|door|driveway|garage|yard)\b/i)
    expect(script).toMatch(/a camera saw/i)
  })
})
