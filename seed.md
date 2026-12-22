# Seed data: content tracker

The content seeded into Sanity (`production`, project `0bxjr1em`), written out for reading.
`backend_sanity/scripts/seed.js` is what actually runs; this file and the dev fixtures in `src/lib/fixtures.js` mirror it, and the three are kept in agreement.

**Workflow:** edit here and in `seed.js` (and the fixture, when a section's shape or copy changes), then apply with `cd backend_sanity && npx sanity exec scripts/seed.js --with-user-token`.

The seed uses `createOrReplace`, which overwrites each document whole. An edit made in the Studio that is not copied into `seed.js` first is lost on the next run.

Field names match `src/lib/queries.js`. Experience and military wording follows the resume in `public/resume/`.

---

## Profile (singleton, `profile`)

- **name:** Christian Bermeo
- **title:** Software Engineer
- **tagline:** I build fast, production-ready web and mobile apps — end to end.
- **bio:** Full-stack software engineer focused on clean, performant React front-ends and pragmatic, well-tested back-ends. The details matter to me.
- **email:** hello@cbermeo.com
- **avatar:** none (no photo for now)
- **resume:** `public/resume/Christian Bermeo Resume 2026.pdf`, uploaded to Sanity as `profile.resumePdf` (powers the "Download resume" button)
- **socials:**
  - github → https://github.com/christiancabp
  - linkedin → https://www.linkedin.com/in/christian-bermeo-679023185/

---

## Projects (`work`), in `position` order (1 = P/01 on the site)

Card image = screenshot at `public/images/projects/<slug>.png`.

`featured` is a boolean: `false` marks a secondary project, and a missing value counts as featured. `status` is an optional short label shown as a badge on the card.

### 1. C.H.A.R.L.I. `charli`
- **featured:** true
- **description:** A self-hosted, JARVIS-style AI assistant that runs my smart home: answers the family on WhatsApp and Telegram, reads the house through a guarded MCP server, and needs a parent's phone approval for anything sensitive.
- **stack / tags:** [Python, MCP, Home Assistant, AI Agents, TypeScript]
- **live:** /charli _(case-study page on this site)_
- **repo:** none _(private)_
- **image:** /images/projects/charli.png

### 2. NovaLife `novalife`
- **featured:** true
- **status:** In development
- **description:** An AI photo calorie tracker that gets international food right, starting with Latin American cuisine: snap your plate, or find what to cook with what you have. Bilingual (ES/EN), coming to iPhone and Android.
- **stack / tags:** [React Native, Expo, TypeScript, Supabase, Next.js, AI]
- **live:** https://novalife.fit
- **repo:** none _(private)_
- **image:** /images/projects/novalife.png

### 3. Space Assault `space-assault`
- **featured:** true
- **description:** A 3D arcade shooter reimagining Space Invaders, rendered in the browser with WebGL.
- **stack / tags:** [Three.js, React, TypeScript, Shaders, Game]
- **live:** https://space-assault.vercel.app
- **repo:** https://github.com/christiancabp/space-assault
- **image:** /images/projects/space-assault.png

### 4. Hangman 3D `hangman-3d`
- **featured:** false
- **description:** A playful 3D take on the classic Hangman word game.
- **stack / tags:** [Three.js, React, TypeScript, Game]
- **live:** https://hangman-3d.vercel.app
- **repo:** https://github.com/christiancabp/Hangman-3D
- **image:** /images/projects/hangman-3d.png

### 5. Raging Sea `raging-sea`
- **featured:** false
- **description:** A real-time animated ocean surface driven by GLSL vertex & fragment shaders, built while following Bruno Simon's Three.js Journey course.
- **stack / tags:** [Three.js, JavaScript, Shaders]
- **live:** https://raging-sea-snowy.vercel.app
- **repo:** https://github.com/christiancabp/RagingSea-threeJS
- **image:** /images/projects/raging-sea.png

---

## Experience (`experience`), newest first

### 1. Software Engineer, Premier Consulting Integration (PCI)
- **url:** https://www.pci.us · **location:** Remote · **dates:** Sep 2022 – Present (current)
- **highlights:**
  - Built full-stack features from design to production across React front ends, secure REST APIs in Node.js/Express and Python/Django services, and AWS infrastructure.
  - Architected and published a shared UI component library with React, Tailwind and Storybook on GitHub Packages, used across multiple React products to keep them visually consistent.
  - Integrated third-party financial services, including Plaid and Stripe, for banking and payment workflows.
  - Maintained Docker-based CI/CD pipelines with GitHub Actions.
  - Led full-stack feature implementations end to end in a cross-functional Agile team.

### 2. Wheeled Vehicle Mechanic (91B), New York Army National Guard
- **location:** NY · **dates:** Jul 2015 – Jul 2022
- **highlights:**
  - Served seven years in the New York Army National Guard while working full time as a civilian.
  - Completed Basic Training and Advanced Individual Training (AIT) at the U.S. Army Ordnance School, Fort Lee, VA, graduating with honors.
  - New York Joint Task Force COVID-19 mission (Dec 2020 to Aug 2021): provided operational support at the Jones Beach vaccination site and alternate care facility, managing patient routing logistics and ensuring compliance across a high-volume, time-critical operation.

---

## Education (`education`)

### New Jersey Institute of Technology (NJIT)
- **degree:** B.S. · **field:** Computer Science
- **dates:** Sep 2026 – May 2029
- **description:** Completing this degree while working full time. Focus on Artificial Intelligence & Robotics. Expected graduation May 2029.

### LaGuardia Community College (LAGCC)
- **degree:** A.S. · **field:** Computer Science
- **dates:** May 2026 _(end date only: the live document has no start date)_
- **description:** Focus on Computer Science.

---

## Skills (`skill`): name · category

| Name | Category |
|------|----------|
| React | Frontend |
| Next.js | Frontend |
| TailwindCSS | Frontend |
| TypeScript | Frontend |
| JavaScript | Frontend |
| HTML | Frontend |
| CSS | Frontend |
| Three.js | Frontend |
| React Native | Frontend |
| Expo | Frontend |
| Node.js | Backend |
| Python | Backend |
| Django | Backend |
| SQL | Backend |
| MongoDB | Backend |
| PostgreSQL | Backend |
| Redis | Backend |
| AWS | Backend |
| Git | Tools |
| Docker | Tools |
| OpenClaw | Tools |
| Claude Code | Tools |
| Local AI | Tools |
| DevOps | Tools |
| CI/CD | Tools |

_Skill icons are rendered from **react-icons** (monochrome, theme-tinted) by name, so no image files are needed. To give a new skill an icon, add its name to `SKILL_ICONS` in `src/sections/Skills.jsx` (unmapped skills fall back to a generic glyph)._

---

## About (`about`): cards

_About cards render text-only (title + description)._

1. **Front-end:** React, Next.js, TailwindCSS, TypeScript, component systems, and accessible, responsive UI.
2. **Back-end:** Node.js, Django, Python, SQL databases, caching, data modeling, and microservices.
3. **Tools:** Git, Docker, OpenClaw, Claude Code, and AWS cloud services.
