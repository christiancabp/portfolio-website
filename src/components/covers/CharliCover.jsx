import { useId, useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { FACTS, HUB_STATES } from '../../pages/charli/facts'
import './CharliCover.css'

// The animated cover of the C.H.A.R.L.I. project card: the desk companion's
// orb listening, thinking and answering, printed in the site's halftone. It
// fills the card's cover box and is decoration inside the card's link.

// The three states the desk companion's orb shows on /charli, with the same
// demo lines the case study plays, so the card can't drift from the page.
const [LISTENING, THINKING, SPEAKING] = ['listening', 'thinking', 'speaking'].map((id) =>
  HUB_STATES.find((state) => state.id === id),
)
const STATES = [
  { ...LISTENING, lit: 'ccb-lit-listen' },
  { ...THINKING, lit: 'ccb-lit-think' },
  { ...SPEAKING, lit: 'ccb-lit-speak' },
]

const NAME = [...'CHARLI']

// A halftone dot field on a 45° lattice, written as one <path> so the whole
// field is a single DOM node. `radiusAt(x, y)` returns each dot's radius.
function dotField(extent, radiusAt, step = 11) {
  const unit = step * Math.SQRT1_2
  const n = Math.ceil(extent / unit)
  let d = ''
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = (i - j) * unit
      const y = (i + j) * unit
      const r = radiusAt(x, y)
      if (r < 0.3) continue
      const s = r.toFixed(1)
      d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${s} ${s} 0 1 0 ${(r * 2).toFixed(1)} 0a${s} ${s} 0 1 0 ${(-r * 2).toFixed(1)} 0z`
    }
  }
  return d
}

// The orb is a disc of radius 100. Its glow is print, not blur: dots that
// shrink to nothing as they leave it.
const HALO = dotField(196, (x, y) => {
  const dist = Math.hypot(x, y)
  if (dist < 92 || dist > 196) return 0
  return 4 * Math.max(0, 1 - (dist - 100) / 96) ** 1.7
})
// And its roundness is ink dots that grow toward the lower right.
const SHADE = dotField(100, (x, y) => {
  if (Math.hypot(x, y) > 106) return 0
  const depth = (x * 0.55 + y * 0.83) / 100
  return 4.3 * Math.min(1, Math.max(0, depth + 0.4)) ** 2
})

export default function CharliCover() {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.2 })
  const reduce = useReducedMotion()
  const clipId = useId()

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`ccb-root bg-surface text-text ${reduce ? '' : 'ccb-anim'} ${
        inView && !reduce ? 'ccb-run' : ''
      }`}
    >
      <div className="ccb-stage">
        <div className="ccb-orb">
          <svg className="ccb-halo text-signal" viewBox="-200 -200 400 400">
            <path d={HALO} fill="currentColor" />
          </svg>

          <div className="ccb-gate ccb-gate-listen">
            <span className="ccb-ring ccb-ring-in" />
            <span className="ccb-ring ccb-ring-in ccb-ring-late" />
          </div>
          <div className="ccb-gate ccb-gate-speak">
            <span className="ccb-ring ccb-ring-out" style={{ '--ccb-s': 1.2, '--ccb-o': 0.7 }} />
            <span
              className="ccb-ring ccb-ring-out ccb-ring-late"
              style={{ '--ccb-s': 1.42, '--ccb-o': 0.3 }}
            />
          </div>

          <svg className="ccb-disc" viewBox="-100 -100 200 200">
            <clipPath id={clipId}>
              <circle r="100" />
            </clipPath>
            <circle r="100" className="fill-signal" />
            <path d={SHADE} clipPath={`url(#${clipId})`} className="fill-ink" />
          </svg>

          <div className="ccb-gate ccb-gate-think">
            <span className="ccb-arc" />
          </div>
        </div>

        <div className="ccb-name display-wide">
          {NAME.map((letter, i) => (
            <span key={letter} className="ccb-letter" style={{ '--ccb-i': i }}>
              {letter}
            </span>
          ))}
        </div>
        <div className="ccb-desk" />

        <p className="ccb-slip ccb-me bg-bg font-medium">
          <span className="ccb-tag ccb-inverse font-mono font-medium uppercase">you</span>
          {LISTENING.line}
        </p>
        <p className="ccb-slip ccb-think bg-surface font-mono text-muted">
          {THINKING.line}
          <span className="ccb-caret caret-blink bg-signal" />
        </p>
        <p className="ccb-slip ccb-reply ccb-inverse font-semibold">
          <span className="ccb-tag bg-signal font-mono font-bold uppercase text-ink">CHARLI</span>
          {SPEAKING.line}
        </p>

        <div className="ccb-foot font-mono font-medium uppercase text-muted">
          <ul className="ccb-rail">
            {STATES.map((state) => (
              <li key={state.id} className="ccb-state">
                {state.label}
                <span className={`ccb-lit ${state.lit} bg-signal font-bold text-ink`}>
                  {state.label}
                </span>
              </li>
            ))}
          </ul>
          <p className="ccb-caption">
            <span className="ccb-slash text-accent">/</span>
            Self-hosted on a Mac mini
            <span className="ccb-wide-only">. Live since {FACTS.liveSince}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
