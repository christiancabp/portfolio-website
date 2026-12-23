# Christian Bermeo: portfolio

The source of [cbermeo.com](https://cbermeo.com), a personal site with two pages:

- **`/`** is the portfolio: hero, about, experience, projects, skills, education and a contact form.
- **`/charli/`** is a case study of C.H.A.R.L.I., a self-hosted AI assistant whose own repository is private.

![Share card for cbermeo.com](public/og-card.png)

Content is edited in a Sanity CMS, fetched when the site is built and refreshed in the browser. The hero background is a GLSL halftone shader in raw WebGL. The site has light and dark themes and honours `prefers-reduced-motion`.

## Stack

- **Build:** [Vite 7](https://vite.dev/) with `@vitejs/plugin-react` (React 18), two HTML entry points
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) through `@tailwindcss/vite`, with CSS-first design tokens in `src/index.css` (no SCSS, no CSS-in-JS)
- **Type:** Anybody (display, variable width axis), Instrument Sans (body) and JetBrains Mono (labels), self-hosted through Fontsource
- **Animation:** [`motion`](https://motion.dev/) (the successor to Framer Motion) and a hand-written WebGL shader
- **Content:** [Sanity](https://www.sanity.io/), read with GROQ queries over its HTTP API
- **Contact form:** Netlify Forms (no backend)
- **Quality:** ESLint 9, Prettier 3, [Vitest](https://vitest.dev/) with Testing Library (jsdom)
- **Hosting:** Netlify, custom domain `cbermeo.com`

## Commands

```bash
npm install            # install dependencies
npm run dev            # Vite dev server at http://localhost:5173
npm run build          # production build to dist/ (fetches content from Sanity)
npm run preview        # serve the production build locally
npm test               # run the Vitest suite once
npm run test:watch     # Vitest in watch mode
npm run lint           # ESLint over the whole project
npm run format         # format with Prettier
npm run format:check   # check formatting without writing
```

Vite 7 needs Node 20.19 or newer; the Netlify build runs on Node 20.

There is no hosted CI. Before pushing, run the checks locally: `npm run lint && npm run format:check && npm test && npm run build`.

## How it is put together

### Pages

The build has two inputs (`vite.config.js`): `index.html` → `src/main.jsx` → `src/App.jsx`, and `charli/index.html` → `src/charli.jsx` → `src/pages/charli/`. There is no client-side router. Each page is a real HTML file with its own title, description and share-card tags, and any other address gets `public/404.html` with a 404 status.

`App.jsx` is a flat list of sections built from a few shared parts in `src/components/`: `Section` (the shell and heading), `Reveal` (the scroll-in animation), `TimelineEntry` (the row used by both Experience and Education) and `ContentState` (the loading, error and empty states).

### Content

1. **The queries.** Every query the site runs is a string exported from `src/lib/queries.js`.
2. **At build time**, a small Vite plugin (`build/content-snapshot.js`) runs each of those queries against Sanity once and exposes the results as the module `virtual:content-snapshot`, an object keyed by the exact query text. The first paint already has the content, with no loading state.
3. **In the browser**, `useSanity` starts from the snapshot and then asks Sanity again, so an edit published after the last deploy still appears without a rebuild.
4. **Without JavaScript**, the same build step writes a plain copy of the content inside `#root` and JSON-LD structured data (the site, the profile page and the person; an article for the case study) into the built HTML. The copy is ordinary markup, not a `<noscript>`, because many readers that skip JavaScript (AI assistants, reader modes) discard `<noscript>`; React empties `#root` when it mounts, and a one-line head script hides the copy until then, so crawlers and link previewers that never run the script still get the text.
5. **In local dev and in tests** the snapshot is empty. `useContent(query, fixture)` then falls back to `src/lib/fixtures.js` when Sanity returns nothing, so the site is browsable against an empty dataset. Production never uses fixtures.

`useContent` returns `{ data, loading, error, status, retry }`. `status` is `loading`, `error`, `empty` or `ready`; a section renders its content only for `ready` and hands the other three to `ContentState`, so a failed request shows a retry button instead of an empty section.

If Sanity cannot be reached during a build, the build still succeeds: the snapshot is empty, the pages fetch their content in the browser, and the build log carries a warning.

Images stored in Sanity go through `imageUrl()` and `imageSrcSet()` in `src/lib/sanity.js`, which ask the image CDN for the width needed and a modern format where the browser accepts one.

### Projects

A project (`work` document) whose `projectLink` is a same-site path such as `/charli` renders as a case-study card that navigates there. Any other link opens the deployed site in a preview modal, unless the project has a `status`: then the card links to the site in a new tab. Two optional fields shape the list: `featured` (set to `false` for a secondary project such as a course exercise; a missing value counts as featured) and `status` (a short badge such as "In development").

### Theme

Dark mode is a `.dark` class on `<html>`. Colours are CSS custom properties redefined under `.dark` and exposed to Tailwind with `@theme inline`, so the same utility classes repaint and no component branches on the theme. An inline script in each HTML file applies the stored or system preference before first paint. The same decision lives in `src/lib/theme.js`, and the copies in `index.html`, `charli/index.html` and `public/404.html` must stay in step with it.

### Contact form

`src/sections/Contact.jsx` posts URL-encoded fields to `/`, which Netlify Forms intercepts. `index.html` carries a hidden copy of the form so that Netlify's build-time crawler can find its fields, and the two must use the same field names, including the `bot-field` honeypot.

## Decisions and their costs

- **Raw WebGL for the hero, not Three.js.** The halftone field is two small fragment shaders (a per-cell noise pass into a texture, then a dot pass) on one full-screen triangle, so it adds a few kilobytes instead of a 3D library. It pauses when off screen or in a hidden tab and draws a single still frame under reduced motion. The cost is hand-written shader set-up and no scene abstractions to lean on.
- **Real HTML pages, not a router.** Each page has its own metadata, and a wrong address is a real 404. The cost is duplication: the theme script exists in three HTML files and has to be kept identical by hand.
- **CMS content fetched at build and again in the browser.** Text is in the HTML for crawlers and on screen at first paint, and content edits still show up without a deploy. The cost is two code paths to keep honest, and a static copy and JSON-LD that are only as fresh as the last build.
- **Design tokens as CSS variables.** One set of utility classes serves both themes. The cost is that `--accent` (safe for text) and `--signal` (a fill, always with dark text) are a convention the code has to follow, not something the tooling enforces.

## Known limitations

- The Sanity dataset is public by design: the site reads it without a token, so nothing private belongs in it. `backend_sanity/scripts/cleanup-legacy.js` removes the documents and uploads of retired content types (see below).
- Nothing in this repository rebuilds the site when content changes. Until the next deploy, the static copy and the JSON-LD describe the content as of the last build.
- The response headers do not include a `script-src` or `default-src` content security policy. The pages carry an inline theme script, read from Sanity's API and image CDN, and embed other sites' project previews, and a policy covering all of that cannot be tested before it is live.
- The project preview modal embeds each project's deployed site in an iframe, so a preview works only while that site allows being framed.

## Environment variables

None are required. The Sanity project id (`0bxjr1em`) and dataset (`production`) are defaulted in code, so a missing variable never breaks a build. Set these only to point at a different project or dataset:

```bash
VITE_SANITY_PROJECT_ID=your_project_id
VITE_SANITY_DATASET=production
```

See `.env.example`. Both are public, client-side values. There is no Sanity token anywhere in the frontend.

## Sanity Studio (content admin)

The schemas and the admin UI live in `backend_sanity/`, a separate npm project with its own `package.json`:

```bash
cd backend_sanity
npm install
npx sanity login   # one-time browser sign-in
npm run dev        # Studio at http://localhost:3333
npm run build
npm run deploy
```

It is a current Sanity Studio (`sanity@^6.15.0`, `sanity.config.ts`, `defineType` schemas under `schemaTypes/`) with six document types that match what the frontend queries: `profile`, `experience`, `education`, `work`, `about` and `skill`. `backend_sanity/CLAUDE.md` is the full reference.

### Content as code

```bash
cd backend_sanity
npx sanity exec scripts/seed.js --with-user-token
```

`scripts/seed.js` writes the whole content model with fixed ids, so it can be run again safely. `seed.md` is the same content written out for reading, and `src/lib/fixtures.js` mirrors it for local dev. The seed replaces each document whole: an edit made in the Studio and not copied into the seed first is lost on the next run.

### Removing the old site's data

```bash
cd backend_sanity
npx sanity exec scripts/cleanup-legacy.js                               # dry run: lists, deletes nothing
npx sanity exec scripts/cleanup-legacy.js --with-user-token -- --apply  # deletes
```

`scripts/cleanup-legacy.js` lists every document of the retired plural types (`works`, `abouts`, `experiences`, `skills`, `testimonials`, `brands`, `contact`) and every image or file asset that no remaining document references. The default is a dry run that prints counts and ids. Only with `--apply` does it delete them, and it never selects the six current types or an asset that one of them references. Deleting is permanent; `backend_sanity/CLAUDE.md` describes the safeguards and how to export a private copy first.

## Share cards

`public/og-card.png` (home) and `public/og-charli.png` (case study) are 1200×630 screenshots of a template in `og/`, built from the site's own tokens, fonts and shader. `og/index.html` has the steps to regenerate them. Link previews are cached by image URL, so a changed card needs the `?v=` number on its `og:image` and `twitter:image` tags bumped.

## Deploy (Netlify)

`netlify.toml` sets the build command (`npm run build`), the publish directory (`dist`), Node 20 and the response headers:

- `/assets/*` keeps the host's default caching (revalidate with an ETag). A year-long `immutable` rule was left out because Netlify applies a path's headers to 404 responses too, which could pin a missing asset's 404 in a cache.
- Every response carries `X-Content-Type-Options: nosniff`, a `Referrer-Policy`, a `Permissions-Policy` that turns off camera, microphone, geolocation, payment and USB, and frame protection (`X-Frame-Options: SAMEORIGIN` and `Content-Security-Policy: frame-ancestors 'self'`).

There are no redirect rules. `public/404.html` is copied to `dist/`, and Netlify serves it with a 404 status for any path that is not a file. `public/sitemap.xml` lists both pages and `public/robots.txt` points to it.

A fresh Netlify site also needs this set up outside the repository:

- **Sanity dataset visibility:** the `production` dataset set to **public** in [sanity.io/manage](https://www.sanity.io/manage), because the site reads it without a token.
- **Sanity CORS origins:** `https://cbermeo.com`, `https://www.cbermeo.com`, the site's `*.netlify.app` address and `http://localhost:5173`.
- **Netlify Forms notifications:** the `contact` form's notification pointed at `hello@cbermeo.com` (Site settings → Forms → Form notifications).

## How this was built

This site was designed and built by Christian Bermeo working with [Claude Code](https://claude.com/claude-code), Anthropic's coding agent. The repository shows how:

- Commits that carry a `Co-Authored-By: Claude` trailer were co-authored with the agent.
- The design spec and the implementation plan for the 2026 rebuild are in `docs/superpowers/`.
- `CLAUDE.md` and `backend_sanity/CLAUDE.md` are the architecture notes the agent works from.
