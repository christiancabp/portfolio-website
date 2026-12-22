import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { EDGES, LAYOUTS, NODES } from './content'
import { curve, describeTopology, nodeBox } from './diagram'

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))

// Shown in place of a node's caption until it is running.
const PLANNED = 'planned'

function Node({ node, at, layout }) {
  const [x, y] = at
  const { w, h, labelSize, subSize, iconSize, iconX, textX } = nodeBox(node, layout)
  const Icon = node.icon
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`}>
      {node.core && (
        // Soft pulse behind the brain.
        <rect
          className="charli-pulse fill-signal"
          x={-6}
          y={-6}
          width={w + 12}
          height={h + 12}
          rx={h / 2 + 6}
          opacity={0.25}
        />
      )}
      <rect
        width={w}
        height={h}
        rx={h / 2}
        className={node.core ? 'fill-signal' : 'fill-surface stroke-border'}
        strokeWidth={1.5}
        strokeDasharray={node.live ? undefined : '5 5'}
      />
      <Icon
        x={iconX}
        y={h / 2 - iconSize / 2}
        size={iconSize}
        className={node.core ? 'text-ink' : node.live ? 'text-accent' : 'text-muted'}
      />
      <text
        x={textX}
        y={h / 2 - 3}
        className={`${node.core ? 'fill-ink' : node.live ? 'fill-text' : 'fill-muted'} font-semibold`}
        fontSize={labelSize}
      >
        {node.label}
      </text>
      <text
        x={textX}
        y={h / 2 + subSize + 3.5}
        className={`${node.core ? 'fill-ink' : 'fill-muted'} font-mono`}
        fontSize={subSize}
      >
        {node.live ? node.sub : PLANNED}
      </text>
    </g>
  )
}

function Diagram({ name, className, shown }) {
  const reduce = useReducedMotion()
  const layout = LAYOUTS[name]
  const { viewBox, axis, pos } = layout

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-labelledby={`topo-${name}`}>
      <title id={`topo-${name}`}>{describeTopology()}</title>

      {EDGES.map(([from, to], i) => {
        const d = curve(pos[from], pos[to], axis)
        const live = byId[from].live && byId[to].live
        return (
          <g key={`${from}-${to}`}>
            {live ? (
              <motion.path
                d={d}
                fill="none"
                className="stroke-border"
                strokeWidth={2}
                initial={{ pathLength: 0 }}
                animate={shown ? { pathLength: 1 } : undefined}
                transition={{ duration: 1.1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              />
            ) : (
              <motion.path
                d={d}
                fill="none"
                className="stroke-border"
                strokeWidth={2}
                strokeDasharray="6 7"
                initial={{ opacity: 0 }}
                animate={shown ? { opacity: 1 } : undefined}
                transition={{ duration: 0.8, delay: 0.6 }}
              />
            )}
            {/* Signals flow only along wires that are live. */}
            {live && !reduce && (
              <circle r={name === 'tall' ? 3.5 : 4.5} className="fill-signal">
                <animateMotion
                  dur={`${2.2 + (i % 3) * 0.5}s`}
                  begin={`${1 + i * 0.35}s`}
                  repeatCount="indefinite"
                  path={d}
                />
              </circle>
            )}
          </g>
        )
      })}

      {NODES.map((n, i) => (
        <motion.g
          key={n.id}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={shown ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.5, delay: 0.15 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <Node node={n} at={pos[n.id]} layout={layout} />
        </motion.g>
      ))}
    </svg>
  )
}

export default function Topology() {
  // Observe this HTML wrapper, not the SVG parts: iOS Safari doesn't reliably
  // report IntersectionObserver hits for SVG children, which left every wire
  // and node stuck invisible on iPhones (only the SMIL dots showed).
  const ref = useRef(null)
  const shown = useInView(ref, { once: true, margin: '-80px' })
  const planned = NODES.filter((n) => !n.live)
  return (
    <div>
      {/* The wide layout needs about 900px to keep its captions readable, so
          tablets get the two-column one as well. */}
      <div ref={ref} className="border border-border bg-surface/50 p-2 sm:p-6">
        <Diagram name="wide" shown={shown} className="hidden h-auto w-full lg:block" />
        <Diagram
          name="tall"
          shown={shown}
          className="mx-auto h-auto w-full max-w-[26rem] lg:hidden"
        />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-signal" /> live today
        </li>
        {planned.length > 0 && (
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-5 rounded-full border border-dashed border-muted" />
            {PLANNED}, not built yet ({planned.map((n) => n.label.toLowerCase()).join(', ')})
          </li>
        )}
      </ul>
    </div>
  )
}
