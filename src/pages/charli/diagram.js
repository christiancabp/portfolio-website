import { EDGES, NODES } from './content'

// Geometry and wording for the topology diagram, kept apart from the SVG so the
// layouts can be checked without a browser.

// A smooth S-curve between two node centers, bending along the layout's main
// axis. Returned as its four Bézier control points.
export function curvePoints([x1, y1], [x2, y2], axis) {
  if (axis === 'x') {
    const mx = (x1 + x2) / 2
    return [
      [x1, y1],
      [mx, y1],
      [mx, y2],
      [x2, y2],
    ]
  }
  const my = (y1 + y2) / 2
  return [
    [x1, y1],
    [x1, my],
    [x2, my],
    [x2, y2],
  ]
}

export function curve(from, to, axis) {
  const [p0, p1, p2, p3] = curvePoints(from, to, axis)
  return `M${p0} C${p1} ${p2} ${p3}`
}

// The pill's size and type scale for one node in one layout.
export function nodeBox(node, layout) {
  const box = { ...layout.node, ...(node.core ? layout.core : null) }
  return { ...box, w: layout.widths?.[node.id] ?? box.w }
}

function rectOf(node, layout) {
  const [x, y] = layout.pos[node.id]
  const { w, h } = nodeBox(node, layout)
  return { left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 }
}

function pointOn([p0, p1, p2, p3], t) {
  const u = 1 - t
  const at = (i) =>
    u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]
  return [at(0), at(1)]
}

// Advance widths as a share of the font size: JetBrains Mono is exactly 0.6;
// 0.5 is a safe ceiling for the labels set in Instrument Sans semibold.
const MONO_ADVANCE = 0.6
const LABEL_ADVANCE = 0.5

// Everything that would make a layout unreadable, as plain sentences: pills
// that overlap or leave the viewBox, captions too long for their pill, and
// (when `wires` is set) wires that run behind a node they don't connect to.
export function layoutProblems(layout, { nodes = NODES, edges = EDGES, wires = false } = {}) {
  const [, , width, height] = layout.viewBox.split(' ').map(Number)
  const rects = nodes.map((n) => ({ node: n, ...rectOf(n, layout) }))
  const problems = []

  for (const r of rects) {
    const { textX, labelSize, subSize, w } = nodeBox(r.node, layout)
    if (r.left < 0 || r.top < 0 || r.right > width || r.bottom > height) {
      problems.push(`${r.node.id} leaves the viewBox`)
    }
    const widest = Math.max(
      r.node.label.length * labelSize * LABEL_ADVANCE,
      r.node.sub.length * subSize * MONO_ADVANCE,
    )
    if (textX + widest > w - 4) problems.push(`${r.node.id}'s caption is too long for its pill`)
  }

  rects.forEach((a, i) => {
    for (const b of rects.slice(i + 1)) {
      const apart = a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top
      if (!apart) problems.push(`${a.node.id} overlaps ${b.node.id}`)
    }
  })

  if (wires) {
    for (const [from, to] of edges) {
      const points = curvePoints(layout.pos[from], layout.pos[to], layout.axis)
      const hit = rects.find(
        (r) =>
          r.node.id !== from &&
          r.node.id !== to &&
          Array.from({ length: 41 }, (_, k) => pointOn(points, k / 40)).some(
            ([x, y]) => x > r.left && x < r.right && y > r.top && y < r.bottom,
          ),
      )
      if (hit) problems.push(`the ${from}-${to} wire runs behind ${hit.node.id}`)
    }
  }
  return problems
}

// The diagram's accessible description, built from the same data it draws, so
// a node that goes live (or a new one) can't leave the description behind.
export function describeTopology(nodes = NODES, edges = EDGES) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const live = edges.filter(([from, to]) => byId[from].live && byId[to].live)
  const planned = nodes.filter((n) => !n.live).map((n) => n.label)
  return [
    `How CHARLI is wired. Live today: ${live
      .map(([from, to]) => `${byId[from].label} to ${byId[to].label}`)
      .join('; ')}.`,
    planned.length ? `Planned, not built yet: ${planned.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}
