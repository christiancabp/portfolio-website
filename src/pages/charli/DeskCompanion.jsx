import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Reveal from "../../components/Reveal";
import { HUB_FEATURES, HUB_PARTS, HUB_STATES } from "./content";

// How the orb moves in each state: a slow breath, a quick listening pulse,
// a spinning "thinking" ring, and a talking wobble.
const ORB = {
  idle: {
    scale: [1, 1.04, 1],
    transition: { repeat: Infinity, duration: 3.2, ease: "easeInOut" },
  },
  listening: {
    scale: [1, 1.12, 1],
    transition: { repeat: Infinity, duration: 0.9, ease: "easeInOut" },
  },
  thinking: { scale: 0.92, transition: { duration: 0.4 } },
  speaking: {
    scale: [1, 1.08, 0.97, 1.1, 1],
    transition: { repeat: Infinity, duration: 0.7 },
  },
};

function Screen() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(reduce ? 3 : 0);
  const state = HUB_STATES[i];

  useEffect(() => {
    if (reduce) return;
    const id = setTimeout(() => setI((n) => (n + 1) % HUB_STATES.length), 2600);
    return () => clearTimeout(id);
  }, [i, reduce]);

  return (
    // Modeled on the real build: black case, screen on top, a chin with the
    // camera under it, leaning back on an angled stand. Hover sits it upright.
    <motion.div
      className="relative mx-auto w-full max-w-lg"
      style={{ transformPerspective: 1200 }}
      initial={{ rotateX: 8 }}
      whileHover={{ rotateX: 0, y: -4 }}
      transition={{ type: "spring", stiffness: 160, damping: 18 }}
    >
      <div className="rounded-[1.4rem] border border-[#2a2826] bg-[#141312] p-3 pb-0 shadow-[10px_10px_0_0_var(--signal)]">
        <div className="relative flex aspect-[16/10] flex-col items-center justify-center overflow-hidden rounded-md bg-[#0d0c0b]">
          {/* Faint grid, JARVIS-style. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(#f2ede4 1px, transparent 1px), linear-gradient(90deg, #f2ede4 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40">
            {state.id === "thinking" && !reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-transparent border-t-signal border-r-signal/40"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
              />
            )}
            <motion.span
              aria-hidden="true"
              className="h-20 w-20 rounded-full sm:h-24 sm:w-24"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #ffd2b8, #ff4f1a 45%, #8a2200 100%)",
                boxShadow: "0 0 60px 10px rgba(255, 79, 26, 0.45)",
              }}
              animate={reduce ? undefined : ORB[state.id]}
            />
          </div>

          <div className="relative mt-4 h-12 px-6 text-center" aria-live="off">
            <AnimatePresence mode="wait">
              <motion.div
                key={state.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
              >
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-signal">
                  {state.label}
                </p>
                <p className="mt-1.5 text-sm text-bone/85">{state.line}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        {/* The chin, with the camera that lets CHARLI see the desk. */}
        <div
          aria-hidden="true"
          className="flex h-12 items-center justify-center sm:h-14"
        >
          <span className="relative h-3.5 w-3.5 rounded-full border border-[#3a3735] bg-[#050505]">
            <span className="absolute left-[3px] top-[3px] h-1 w-1 rounded-full bg-[#6b7bff]/60" />
          </span>
        </div>
      </div>
      {/* The angled stand. */}
      <div
        aria-hidden="true"
        className="mx-[6%] h-4 rounded-b-xl bg-[#0a0a0a] [clip-path:polygon(2%_0,98%_0,100%_100%,0_100%)]"
      />
    </motion.div>
  );
}

// The actual build: the front at the desk, and the back with the parts called out.
function RealThing() {
  return (
    <div className="mt-20">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
          <span aria-hidden="true">/ </span>the real thing
        </p>
      </Reveal>
      <div className="mt-6 grid gap-6 md:grid-cols-[1.155fr_1.248fr]">
        <Reveal className="h-full">
          <figure className="group flex h-full flex-col overflow-hidden border border-border bg-surface">
            <div className="overflow-hidden">
              <img
                src="/images/charli/hub-front.webp"
                alt="The CHARLI desk companion on a desk: a black case with a lit 7-inch touchscreen and a camera below it"
                loading="lazy"
                className="w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
            <figcaption className="flex-1 border-t border-border px-4 py-3 font-mono text-xs text-muted">
              On my desk.
            </figcaption>
          </figure>
        </Reveal>
        <Reveal delay={0.1} className="h-full">
          <figure className="flex h-full flex-col overflow-hidden border border-border bg-surface">
            <div className="relative">
              <img
                src="/images/charli/hub-inside.webp"
                alt="The back of the desk companion, opened: a Raspberry Pi 5 with an NVMe SSD, a USB microphone, the touchscreen ribbon cable and the camera module"
                loading="lazy"
                className="w-full"
              />
              {HUB_PARTS.map((part, i) => (
                <motion.span
                  key={part.label}
                  aria-hidden="true"
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center"
                  style={{ left: `${part.x}%`, top: `${part.y}%` }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 18,
                    delay: 0.3 + i * 0.12,
                  }}
                >
                  <span className="relative flex h-4 w-4 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-signal/60" />
                    <span className="h-2.5 w-2.5 rounded-full border-2 border-bone bg-signal" />
                  </span>
                  <span className="ml-1.5 hidden whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[0.65rem] text-bone backdrop-blur sm:inline">
                    {part.label}
                  </span>
                </motion.span>
              ))}
            </div>
            <figcaption className="flex-1 border-t border-border px-4 py-3 font-mono text-xs text-muted">
              Inside: {HUB_PARTS.map((p) => p.label).join(" · ")}.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </div>
  );
}

export default function DeskCompanion() {
  return (
    <div>
      <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <Screen />
        </Reveal>
        <div>
          <Reveal>
            <p className="max-w-xl text-lg leading-relaxed text-text">
              CHARLI also lives on my desk. My daughter and I built it from a
              Raspberry Pi 5, a 7" touchscreen, a camera, a microphone and a
              speaker. Talk to it like JARVIS and a glowing orb shows you what
              it's doing.
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {HUB_FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <li>
                  <h3 className="font-semibold text-text">
                    <span
                      aria-hidden="true"
                      className="mr-2 font-mono text-xs text-accent"
                    >
                      0{i + 1}
                    </span>
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {f.body}
                  </p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
      <RealThing />
    </div>
  );
}
