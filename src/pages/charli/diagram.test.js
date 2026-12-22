import { describe, it, expect } from 'vitest'
import { EDGES, LAYOUTS, NODES } from './content'
import { describeTopology, layoutProblems, nodeBox } from './diagram'

describe('topology layouts', () => {
  it('place every node, with no overlapping, cut-off or overlong pill', () => {
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      expect(Object.keys(layout.pos).sort(), name).toEqual(NODES.map((n) => n.id).sort())
      expect(layoutProblems(layout), name).toEqual([])
    }
  })

  it('keeps every wire clear of nodes it does not connect', () => {
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      expect(layoutProblems(layout, { wires: true }), name).toEqual([])
    }
  })

  it('reports the faults it exists to catch', () => {
    const crowded = {
      ...LAYOUTS.tall,
      pos: { ...LAYOUTS.tall.pos, solar: LAYOUTS.tall.pos.devices },
    }
    expect(layoutProblems(crowded)).toContain('devices overlaps solar')

    const offEdge = { ...LAYOUTS.tall, pos: { ...LAYOUTS.tall.pos, solar: [330, 624] } }
    expect(layoutProblems(offEdge)).toContain('solar leaves the viewBox')

    const narrow = { ...LAYOUTS.tall, widths: { phones: 120 } }
    expect(layoutProblems(narrow)).toContain("phones's caption is too long for its pill")

    // A node dropped straight under the phones sits on the phones-to-CHARLI wire.
    const blocked = { ...LAYOUTS.tall, pos: { ...LAYOUTS.tall.pos, glasses: [172, 124] } }
    expect(layoutProblems(blocked, { wires: true })).toContain(
      'the phones-charli wire runs behind glasses',
    )
  })

  it('sizes the core node and per-node overrides from the layout', () => {
    const charli = NODES.find((n) => n.core)
    const phones = NODES.find((n) => n.id === 'phones')
    expect(nodeBox(charli, LAYOUTS.tall)).toMatchObject(LAYOUTS.tall.core)
    expect(nodeBox(phones, LAYOUTS.tall).w).toBe(LAYOUTS.tall.widths.phones)
    expect(nodeBox(phones, LAYOUTS.wide).w).toBe(LAYOUTS.wide.node.w)
  })
})

describe('describeTopology', () => {
  it('lists only live connections as live and names what is planned', () => {
    const text = describeTopology()
    const planned = NODES.filter((n) => !n.live)
    expect(planned.length).toBeGreaterThan(0)
    const [live, later] = text.split('Planned, not built yet:')
    for (const n of planned) {
      expect(live).not.toContain(n.label)
      expect(later).toContain(n.label)
    }
    expect(live).toContain('Family phones to CHARLI')
    expect(EDGES.some(([from]) => planned.some((n) => n.id === from))).toBe(true)
  })

  it('drops the planned sentence once everything is live', () => {
    const allLive = NODES.map((n) => ({ ...n, live: true }))
    expect(describeTopology(allLive)).not.toContain('Planned')
    expect(describeTopology(allLive)).toContain('Smart glasses to CHARLI')
  })
})
