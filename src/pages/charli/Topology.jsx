import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { EDGES, LAYOUTS, NODES } from './content'

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))

// A smooth S-curve between two node centers, bending along the layout's main axis.
function curve([x1, y1], [x2, y2], axis) {
  if (axis === 'x') {
    const mx = (x1 + x2) / 2
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`
  }
  const my = (y1 + y2) / 2
  return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`
}

function Node({ node, at, small }) {
  const [x, y] = at
  const w = node.core ? (small ? 150 : 190) : small ? 150 : 180
  const h = node.core ? (small ? 64 : 76) : small ? 54 : 58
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
        x={small ? 14 : 18}
        y={h / 2 - (small ? 9 : 10)}
        size={small ? 18 : 20}
        className={node.core ? 'text-ink' : node.live ? 'text-accent' : 'text-muted'}
      />
      <text
        x={small ? 40 : 48}
        y={h / 2 - 3}
        className={`${node.core ? 'fill-ink' : 'fill-text'} font-semibold`}
        fontSize={node.core ? (small ? 17 : 20) : small ? 12.5 : 14}
      >
        {node.label}
      </text>
      <text
        x={small ? 40 : 48}
        y={h / 2 + (small ? 13 : 15)}
        className={`${node.core ? 'fill-ink' : 'fill-muted'} font-mono`}
        fontSize={small ? 9.5 : 10.5}
      >
        {node.live ? node.sub : 'coming soon'}
      </text>
    </g>
  )
}

function Diagram({ layout, small, className, shown }) {
  const reduce = useReducedMotion()
  const { viewBox, axis, pos } = LAYOUTS[layout]

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-labelledby={`topo-${layout}`}>
      <title id={`topo-${layout}`}>
        How CHARLI is wired: family phones, the desk companion and smart glasses talk to CHARLI;
        voice in each room and CHARLI both reach the smart house hub, which runs the cameras,
        lights, devices and solar panels.
      </title>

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
            {/* Signals flowing along the live wires. */}
            {live && !reduce && (
              <circle r={small ? 3.5 : 4.5} className="fill-signal">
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
          <Node node={n} at={pos[n.id]} small={small} />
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
  return (
    <div>
      <div ref={ref} className="border border-border bg-surface/50 p-3 sm:p-6">
        <Diagram layout="wide" shown={shown} className="hidden h-auto w-full md:block" />
        <Diagram
          layout="tall"
          shown={shown}
          small
          className="mx-auto h-auto w-full max-w-sm md:hidden"
        />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-signal" /> live today
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-5 rounded-full border border-dashed border-muted" /> coming soon
        </li>
      </ul>
    </div>
  )
}
