# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A two-page personal portfolio site (the home page and the `/charli` case study) built with **Vite + React 18 + Tailwind CSS v4**. Content is sourced from a Sanity CMS, fetched at build time and again in the browser, with dev-only fixture fallbacks. The repo contains **two independent projects** with different package managers:

- **`/`** (root) — the React/Vite frontend (npm)
- **`/backend_sanity`** — the Sanity Studio that defines the content schemas and admin UI (npm). It runs the **current Sanity Studio** (`sanity@^6.15.0`) with a content model matching what the frontend queries — see `backend_sanity/CLAUDE.md`.

## Commands

```bash
npm run dev          # Vite dev server at http://localhost:5173
npm run build        # production build to dist/
npm run preview      # preview the production build
npm test             # Vitest, run once
npm run test:watch   # Vitest, watch mode
npm run lint         # ESLint (flat config in eslint.config.mjs)
npm run format       # Prettier, write
npm run format:check # Prettier, check only
```

There is no hosted CI and none should be added (the owner's GitHub Actions minutes are reserved). Before pushing, run `npm run lint && npm run format:check && npm test && npm run build` locally.

Sanity Studio (from `backend_sanity/`): `npx sanity login` (one-time auth), then `npm run dev` (`sanity dev`, studio at `:3333`), `npm run build`, `npm run deploy`.

## Architecture

### Styling: Tailwind v4 tokens, not SCSS

Tailwind is wired in via the `@tailwindcss/vite` plugin (`vite.config.js`) — there's no `tailwind.config.js`; everything is CSS-first in `src/index.css`. Design tokens (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-hover`, `--border`, `--signal`, `--ink`, `--bone`) are plain CSS custom properties, redefined under `.dark`, then re-exposed as Tailwind color utilities via `@theme inline` (e.g. `--color-accent: var(--accent)` → use `text-accent`, `bg-bg`, `border-border` as normal utility classes). Because `@theme inline` reads the *live* variable, the same utility classes automatically repaint for dark mode — components never branch on theme in JS for color. There is no SCSS anywhere in this codebase.

Visual identity ("signal / arcade-industrial"): warm bone/ink palette with one vermilion. `--accent` is the **text-safe** accent (contrast-checked per theme); `--signal` is the vivid **fill** (buttons, bands, hover floods) and is always paired with `text-ink`. Don't put small `text-signal` copy on the light theme — use `text-accent`. Fonts: **Anybody** (display; its `font-stretch` 50–150% width axis is the signature — see `.display-wide` / `.display-tight` in `index.css`), **Instrument Sans** (body), **JetBrains Mono** (labels). Anybody is imported via `@fontsource-variable/anybody/wdth.css` (the default entry lacks the width axis).

### Dark mode

Class-strategy dark mode, toggled by adding/removing `.dark` on `<html>`:

- `src/context/ThemeProvider.jsx` owns the `theme` state, flips the `dark` class, and persists to `localStorage` on every change.
- `src/lib/theme.js` (`resolveInitialTheme`) picks the initial theme: stored preference wins, otherwise `prefers-color-scheme`.
- `index.html`, `charli/index.html` and `public/404.html` each have the same inline `<script>` (before React mounts) that applies the same logic synchronously to avoid a flash of the wrong theme.
- `ThemeToggle` (in the Navbar) calls `useTheme().toggle()`.

If you touch theme init logic, keep `resolveInitialTheme` and the inline script in all three HTML files in sync — they intentionally duplicate the same decision so the pre-hydration paint matches React's first render.

### Composition and shared primitives

`src/main.jsx` wraps `<App>` in `ThemeProvider` and `<MotionConfig reducedMotion="user">` (so does `src/charli.jsx`). `App.jsx` is a flat list: `Navbar` + `Hero, About, Experience, Projects, Skills, Education, Contact` sections + `Footer`. There is no HOC-wrapping layer (no AppWrap/MotionWrap) — each section is a plain component that composes shared primitives directly:

- **`Section`** (`src/components/Section.jsx`) — standard `<section>` shell (id, max-width, padding, optional eyebrow/title header). Sections use this for consistent spacing/anchors instead of each rolling its own layout.
- **`Reveal`** (`src/components/Reveal.jsx`) — `motion/react` fade+slide-up on scroll into view (`whileInView`, `once: true`). This is the standard entrance animation; use it rather than ad hoc `motion.div` variants.
- **`ContentState`** (`src/components/ContentState.jsx`) — what a section renders when its content is not ready: a skeleton for `loading`, a retry prompt for `error`, the "nothing yet" line for `empty`. Sections must use it instead of treating missing data as empty.
- **`Rise`** / **`SocialLinks`** — the clipped rise-in used by both heroes, and the labelled GitHub/LinkedIn links built from `profile.socials` (`src/lib/socials.js`).
- **`TimelineEntry`** (`src/components/TimelineEntry.jsx`) — shared ledger-row layout (date rail + title block) used by both Experience and Education so the two sections render identically.
- **`HalftoneField`** (`src/components/HalftoneField.jsx`) — the Hero's live GLSL halftone background in raw WebGL (no Three.js). Reads `--bg`/`--signal` from CSS and repaints on theme change via a MutationObserver; pauses offscreen/hidden-tab; single still frame under reduced motion. Intentionally no `loseContext()` in cleanup (StrictMode remount reuses the canvas).
- **`ProximityText`** — per-letter spans whose width/weight axes compress toward the cursor (math in `src/lib/proximity.js`, unit-tested). Touch devices get a CSS `breathe` wave instead.
- **`Cursor`** — custom cursor for fine pointers only (adds `.has-cursor` to `<html>`). Any element with `data-cursor="label"` turns the ring into a labelled badge (project cards use `play`); inner links get the plain ring (`src/lib/cursor.js`).
- **`Marquee`** / **`SignalBands`** / **`ScrollProgress`** — seamless CSS ticker (content rendered twice, track slides −50%), the crossed tape bands under the hero, and the top scroll bar.
- **`GlitchText`** (`src/components/GlitchText.jsx`) — the Hero's role-cycling text scrambles between words on an interval (`requestAnimationFrame`-driven), honors `prefers-reduced-motion` by snapping instead of scrambling. Its box is sized from an invisible copy of every word, so changing the word never shifts the layout. The role list lives in `src/lib/roles.js` (shared with `SignalBands`). Cycling index math lives in `src/lib/glitch.js` (`nextIndex`) so it's unit-testable outside the animation loop.

Two more pieces of page behaviour live in `src/lib/`: `hashScroll.js` (`watchHash`, called from a layout effect in `App.jsx` and `CharliPage.jsx`) makes `/#projects`-style links land on their section even though sections render after first paint, and `links.js` holds `safeUrl`, the allowlist every CMS-provided URL goes through before it becomes an `href` or iframe `src` (the static HTML builder uses the same function). `ProjectModal` traps focus, returns it to the opener, makes the page behind inert and sandboxes its iframe; project cards are plain containers with a real button or link as the primary action (`primaryAction` in `links.js`).

Animation uses `motion` (the Framer Motion successor package, imported from `motion/react`), not `framer-motion`.

### Case-study pages (`/charli`)

The build is multi-page (`vite.config.js` `rollupOptions.input`): besides `index.html`, `charli/index.html` → `src/charli.jsx` → `src/pages/charli/` is a standalone case study for CHARLI, whose repo is private. It is a real HTML file with its own title/OG tags (there is no SPA catch-all; unknown paths get `public/404.html`). Its engineering section (`DeepDive`) is always open, counts quoted in more than one place come from `FACTS`/`CHANNELS`/`APPS` in `content.js`, and the diagram's layout maths is in `diagram.js`. Its inline theme script duplicates `index.html`'s, so keep all three in sync with `resolveInitialTheme`. Content lives in `src/pages/charli/content.js` and must stay **public-safe** (no addresses, IPs, usernames, camera placement, device inventory); photos in `public/images/charli/` are cropped and EXIF-stripped.

A project whose `projectLink` is a same-site path (`isCaseStudyLink` in `src/lib/links.js`, e.g. `/charli`) renders as a "case study" card that navigates there, instead of opening the iframe live-preview modal. A card's cover is normally the CMS image, but `CODE_COVERS` in `src/sections/Projects.jsx` maps a case-study path to a cover drawn in code: `/charli/` gets `src/components/covers/CharliCover.jsx` (the orb listening, thinking and answering; one CSS loop that runs only while the card is in view and holds a still frame under reduced motion; its wordmark is sized below the hero name on purpose and its letters never move). It reads its lines from `src/pages/charli/facts.js`, a leaf module that `content.js` re-exports, so the home page does not load the whole case study. Two optional `work` fields shape the list: `featured: false` moves a project to the compact "Earlier experiments" row (a missing value counts as featured), and a `status` string shows a badge and makes the card link out ("visit site") instead of previewing.

### Content flow: build-time snapshot, Sanity + dev fixtures

`src/lib/sanity.js` exports `fetchQuery`, a small fetch wrapper for the Sanity query API (there is no `@sanity/client`; project `0bxjr1em` / dataset `production`, both **defaulted** in code so a missing env var never crashes production — override via `VITE_SANITY_PROJECT_ID`/`VITE_SANITY_DATASET`) and exposes `imageUrl`/`imageSrcSet` for resolving Sanity image refs in a modern format. `src/lib/queries.js` holds the GROQ query strings (`PROFILE`, `ABOUTS`, `EXPERIENCES`, `PROJECTS`, `SKILLS`, `EDUCATION`).

Data fetching is layered:

- `build/content-snapshot.js` — a Vite plugin that, during `vite build`, fetches **every string export of `src/lib/queries.js`** and serves the results as the virtual module `virtual:content-snapshot` (`{}` in dev, in tests, and when the fetch fails; the build still succeeds). It also writes a plain copy of the content **inside `#root`** (hidden by `html.js [data-static]` once the head script has run, and emptied by `createRoot().render()` on mount; it is not in a `<noscript>`, which non-JavaScript readers such as AI assistants discard) and JSON-LD structured data into the built HTML (`build/html.js`, all CMS text escaped). So: every query the app runs must be an exported constant in `queries.js`, never written inline.
- `useSanity(query, params)` (`src/hooks/useSanity.js`) — a module-level store read with `useSyncExternalStore`: snapshot data is the initial state, a background request revalidates it and swaps in the result only if it differs, identical queries share one request, and a failed revalidation keeps what is on screen.
- `useContent(query, fixture)` (`src/hooks/useContent.js`) — returns `{ data, loading, error, status, retry }` with `status` one of `loading | error | empty | ready`. It calls `useSanity`, then runs the result through `pickContent` (`src/lib/content.js`): if Sanity's result is empty/null **and** `import.meta.env.DEV` is true, it falls back to a static fixture from `src/lib/fixtures.js`. **In production this fallback never fires** — an empty Sanity dataset means an empty section, by design (no fake content ever ships).

This means the site is fully browsable in local dev even with no Sanity data configured, but you should not rely on fixtures matching what's actually in production Sanity — always sanity-check (no pun intended) real content shapes against `src/lib/queries.js` when changing a section's expected fields.

`src/lib/format.js` has small presentation adapters consumed by sections: `groupByCategory` (Skills) and `formatDateRange` (Experience/Education, "Mon YYYY → Present" style).

### Contact form: Netlify Forms, no backend

`Contact.jsx` submits via a POST to `/` (the honeypot field `bot-field` is in both forms; a filled honeypot is never sent) with `Content-Type: application/x-www-form-urlencoded`, body built by `encode()` (`src/lib/netlify.js`) — the vanilla Netlify Forms pattern, not a custom API. `index.html` contains a hidden static `<form name="contact" netlify ...>` purely so Netlify's build-time crawler can detect the form's fields (Netlify only picks up forms present in the built HTML, not ones rendered later by React). The real, interactive form in `Contact.jsx` must keep its field `name`s in sync with that hidden form. There's no server code and no Sanity write token involved in the contact flow — submissions land in Netlify's Forms dashboard, routed by email notification.

### Deploy

Netlify, custom domain `cbermeo.com`. `netlify.toml`: build `npm run build`, publish `dist`, Node 20 pinned for the build environment, baseline security headers, and **no redirect rules**: unknown paths get `public/404.html` with a real 404. `/assets/*` deliberately has no long-lived cache rule (Netlify applies path headers to 404s too). Content lives in Sanity and is written by `backend_sanity/scripts/seed.js` (mirrored in `seed.md` and `src/lib/fixtures.js`; keep the three in step); `backend_sanity/scripts/cleanup-legacy.js` removes retired document types and is a dry run unless given `--apply`. Because the first paint and the no-JavaScript HTML come from the build-time snapshot, a content change is fully live only after the next Netlify build. Getting live content and form delivery working on a fresh Netlify site also requires dashboard-side setup (public Sanity dataset, Sanity CORS origins, Netlify Forms notification email) — see `README.md` for the checklist.
