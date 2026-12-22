import ReactDOM from 'react-dom/client'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/jetbrains-mono'
import '../src/index.css'
import HalftoneField from '../src/components/HalftoneField'

// 1200x630 share cards built from the site's real tokens, fonts and shader so
// a link preview reads as the same object as the page it opens. One template,
// two cards: /og/ is the home card, /og/?card=charli the case study's.

function Star() {
  return <span className="text-[0.6em]">✺</span>
}

function Frame({ label, url, band, children }) {
  return (
    <div
      id="card"
      className="relative isolate overflow-hidden bg-bg text-text"
      style={{ width: 1200, height: 630 }}
    >
      <div className="absolute inset-0 -z-10">
        <HalftoneField maxDpr={2} />
      </div>

      <div className="flex h-full flex-col px-16 pb-0 pt-12">
        <div className="flex items-center justify-between border-b border-border pb-4 font-mono text-[15px] uppercase tracking-[0.2em] text-muted">
          <span>
            <span className="text-accent">[</span> {label} <span className="text-accent">]</span>
          </span>
          <span className="flex items-center gap-2.5 text-text">
            <span className="inline-block h-2 w-2 rounded-full bg-signal" />
            {url}
          </span>
        </div>

        {children}
      </div>

      {/* Tape band bleeding off the bottom edge, like the page's SignalBands. */}
      <div className="absolute bottom-5 left-[-4%] right-[-4%] -rotate-[2deg] border-y-2 border-ink bg-signal py-3 text-ink">
        <p className="display-wide flex items-center justify-center gap-[0.55em] whitespace-nowrap text-[24px]">
          {band.map((item, i) => (
            <span key={item} className="flex items-center gap-[0.55em]">
              {i > 0 && <Star />}
              {item}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}

function HomeCard() {
  return (
    <Frame
      label="portfolio"
      url="cbermeo.com"
      band={['React', 'TypeScript', 'Node', 'Python', 'AWS', 'AI agents']}
    >
      <div className="mt-14">
        <p className="mb-3 font-mono text-[22px] text-muted">
          <span className="text-accent">cbermeo:~$</span> hello, i&apos;m
        </p>
        <p className="display-wide text-[112px] leading-[0.86]">Christian</p>
        <p className="display-wide flex items-end gap-4 text-[112px] leading-[0.86]">
          Bermeo
          <span className="mb-[0.1em] inline-block h-[0.62em] w-[0.34em] bg-signal" />
        </p>
        <p className="mt-7 flex items-baseline gap-5">
          <span className="display-tight text-[48px] leading-none text-accent">
            Software Engineer
          </span>
          <span className="font-mono text-[19px] uppercase tracking-[0.14em] text-muted">
            full-stack since 2022 · currently at PCI
          </span>
        </p>
      </div>
    </Frame>
  )
}

function CharliCard() {
  return (
    <Frame
      label="case study / Christian Bermeo"
      url="cbermeo.com/charli"
      band={['Guarded MCP tools', 'Policy as code', 'Phone approvals']}
    >
      <div className="mt-12">
        <p className="mb-6 font-mono text-[19px] uppercase tracking-[0.22em] text-accent">
          / personal AI · smart home · built at home
        </p>
        <p className="display-wide text-[124px] leading-[0.85]">C.H.A.R.L.I.</p>
        <p className="mt-5 font-mono text-[19px] text-muted">
          Christian&apos;s Home Artificial Reasoning &amp; Learning Intelligence
        </p>
        <p className="display-tight mt-7 text-[46px] leading-none text-text">
          My own JARVIS, running my real house.
        </p>
      </div>
    </Frame>
  )
}

const CARDS = { home: HomeCard, charli: CharliCard }
const Card = CARDS[new URLSearchParams(window.location.search).get('card')] || HomeCard

ReactDOM.createRoot(document.getElementById('root')).render(<Card />)
