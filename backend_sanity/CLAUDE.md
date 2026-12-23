# CLAUDE.md — Sanity Studio (backend_sanity)

Guidance for the Sanity content backend. See the root `CLAUDE.md` for the frontend that consumes this data.

## What this is

The **Sanity Studio** (content admin UI + schema definitions) for the portfolio. It is a self-contained project with its own `node_modules`, its own `package.json`, and **npm** (not yarn). It shares the Sanity project `0bxjr1em` / dataset `production` with the frontend — the frontend reads this data at runtime via `src/lib/sanity.js`.

```bash
npx sanity login   # one-time browser auth, needed before first dev/deploy
npm run dev         # sanity dev → studio at http://localhost:3333
npm run build        # sanity build
npm run deploy        # sanity deploy
```

The hosted Studio is https://christian-bermeo.sanity.studio; `studioHost` and the deployment `appId` in `sanity.cli.ts` make `npm run deploy` non-interactive. Redeploy after a schema change so the hosted Studio can edit the new fields.

There is no access token anywhere in this project or the frontend: the Studio authenticates interactively via `sanity login`, and the live site reads the `production` dataset anonymously (it's public — see root `README.md` for the CORS/visibility setup).

## Current Sanity Studio (v6, not legacy v2)

This runs the current Sanity Studio architecture:

- Config lives in **`sanity.config.ts`**, built with `defineConfig` — project id, dataset, and plugins (`structureTool`, `visionTool`) are declared there. `sanity.cli.ts` (via `defineCliConfig`) holds the project id/dataset the CLI itself uses for `dev`/`build`/`deploy`.
- Schemas are plain TypeScript modules under `schemaTypes/`, each built with `defineType`/`defineField` and exported from `schemaTypes/index.ts` as the `schemaTypes` array, which is passed straight into `defineConfig({ schema: { types: schemaTypes } })`. There is no parts system and no `sanity.json`.
- Deps are `sanity@^6.15.0` and `@sanity/vision@^6.15.0`, and the Studio runs on **React 19**. The frontend is a separate project on React 18; the two do not share dependencies. Note: the globally-installed `@sanity/cli` package version (8.x) is independent of the `sanity` library version used by this Studio — they're versioned separately and 8.x tooling running a 6.x Studio is expected/normal.
- `structureTool` is configured with a custom structure (`sanity.config.ts`) that pins **Profile** as a singleton list item (`S.document().schemaType('profile').documentId('profile')`) above a divider, followed by the regular document-type list for everything else.

## Adding or changing a schema

1. Create `schemaTypes/<type>.ts` exporting a default `defineType({...})` (see any existing file for the pattern — `defineField` for individual fields, `preview`/`orderings` as needed).
2. Import it in `schemaTypes/index.ts` and add it to the `schemaTypes` array. **Both steps are required** — a type that isn't in that array is invisible to the Studio and to `defineConfig`.
3. If the frontend consumes the type, update the corresponding GROQ query in `src/lib/queries.js` (root project) too — field names are matched by exact string, there's no shared type contract between Studio and frontend.

## Content model

Six document types, matching what the frontend queries (`src/lib/queries.js`) and renders (`src/lib/fixtures.js` for dev fallbacks):

| Type         | Fields                                                                                          | Notes |
|--------------|--------------------------------------------------------------------------------------------------|-------|
| `profile`    | name, title, tagline, bio, email, avatar (image), resumePdf (file), socials[] (`{platform, url}`) | Singleton — pinned in the Studio structure with a fixed `documentId('profile')`. |
| `experience` | role, company, companyUrl, location, startDate, endDate, current (bool), highlights[], logo (image) | Ordered newest-start-first; preview shows role/company. |
| `education`  | school, degree, field, location, startDate, endDate, description, logo (image)                   | Ordered newest-end-first; preview shows school/degree. |
| `work`       | title, position, featured (bool), status, description, image, projectLink, codeLink, tags[]      | Titled "Project" in the Studio UI; preview shows title/image. See the notes below the table. |
| `about`      | title, description, image                                                                        | Plain document type, not a singleton — multiple `about` items are expected. |
| `skill`      | name, category (`Frontend`/`Backend`/`Tools`/`Other`), icon (image), bgColor                      | Preview shows name/category/icon. |

Image fields are normalized across all types (`image`/`avatar`/`logo`/`icon`) — there is no more `imgUrl`/`imgurl` casing inconsistency.

Notes on `work`:

- `position` is the order on the site (1 shows first, as P/01). Projects without one go last.
- `featured` separates main projects from secondary ones (early experiments, course exercises). **A missing value counts as featured**, so a document that predates the field keeps its place until someone sets it to off.
- `status` is an optional short label shown as a badge on the card, such as "In development". Setting it also changes what the card does: it links to the site in a new tab ("visit site") instead of opening the live-preview modal. Leave it empty for finished work.
- `projectLink` is a deployed site (`https://…`) or a same-site path (`/charli`); a same-site path makes the card link to a case-study page.

### Gone from the old (Studio v2) content model

The previous content model — `works`, `abouts` (as a distinct type from today's `about`), `experiences`/`workExperience`, `testimonials`, `brands`, and `contact` — no longer exists in the schema. In particular:

- `testimonials` and `brands` were dropped entirely (no frontend section consumes them anymore).
- `contact` (the write-only document type the old Footer form used to `client.create()` into) is gone; the current contact form uses Netlify Forms instead (see root `CLAUDE.md`).
- `experiences`/`workExperience` was replaced by the flat `experience` document type above.

**No data migration was performed** as part of this schema migration — only the schema/config code changed. Old v2 documents of the removed types, and the images uploaded for them, stay in the `production` dataset until they are deleted: no current schema type addresses them and the site never queries them. `scripts/cleanup-legacy.js` (below) lists and removes them.

## Scripts (`scripts/`)

Both run through `sanity exec` from this folder, so they use the project and dataset in `sanity.cli.ts`. Arguments for the script itself go after a `--`.

### `seed.js`: content as code

```bash
npx sanity exec scripts/seed.js --with-user-token
```

Writes the whole current content model (profile, experience, education, projects, skills, about cards) with fixed `_id`s and `createOrReplace`, uploading the project screenshots and the resume from `../public`. Running it twice gives the same result. It is mirrored for reading in `../seed.md` and, for local dev, in `../src/lib/fixtures.js`; keep the three in agreement.

**`createOrReplace` overwrites each document whole.** A field edited in the Studio and not copied into `seed.js` is lost on the next run. Before running it, compare the seed with what is live and bring the seed up to date first.

### `cleanup-legacy.js`: remove the retired content model

```bash
npx sanity exec scripts/cleanup-legacy.js                              # dry run (default): lists, deletes nothing
npx sanity exec scripts/cleanup-legacy.js --with-user-token            # dry run that also lists drafts
npx sanity exec scripts/cleanup-legacy.js --with-user-token -- --apply # deletes
```

The script:

1. Lists every document of the retired plural types (`works`, `abouts`, `experiences`, `skills`, `testimonials`, `brands`, `contact`) and every image or file asset that no remaining document references. It prints ids, types, file names and sizes only, never document contents.
2. With `--apply`, deletes those documents in one transaction, then asks the dataset again for assets with no referrer at all and deletes those. Deleting the asset document is what removes the file from `cdn.sanity.io`.
3. Ends by checking that no retired document or unreferenced asset is left and that the count of every current type is the same as before.

What keeps it away from current content: it selects documents by the seven retired type names only; it stops before deleting anything if a document of any other type references a retired document; and an asset is removed only when nothing references it, so one reference from a current document (or from a type the script does not know) keeps it. `--apply` without a token stops with a message, and any argument other than `--apply` is rejected instead of ignored.

Note that "unreferenced" includes an image uploaded to the Studio and not yet used in a document. Deleting is permanent. To keep a private copy first, export the dataset to a path **outside this repository** (a dataset export never belongs in a public repo):

```bash
npx sanity dataset export production /path/outside/the/repo/backup.tar.gz
```
