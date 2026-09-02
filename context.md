Here's a complete context document you can paste into a fresh Kiro instance after moving the briefing/ folder to its own location.

markdown

# Telepro WMS — Interactive Briefing (Project Context)

## What this project is

A standalone, animated, scroll-driven **briefing/presentation website** for
**Telepro WMS**, a barcode-driven warehouse inventory management system. It is a
static site (no build step, no framework) that also serves as a gateway into the
full project documentation via an in-page modal.

This repo used to live inside the Telepro monorepo at `telepro/briefing/`. It has
been moved out to be tracked as its own repository.

- **Live site:** https://eimf.github.io/telepro-briefing/
- **GitHub repo:** https://github.com/eimf/telepro-briefing (public, owner `eimf`)
- **Hosting:** GitHub Pages, served from the `main` branch root.
- **Deploy model:** push to `main` → GitHub Pages rebuilds automatically (~1 min).

## Tech / stack

- Pure static **HTML + CSS + vanilla JS**. No bundler, no framework, no build step.
- **anime.js v3.2.1** — vendored locally at `lib/anime.min.js` (MIT).
- **marked v4.3.0** — loaded from CDN in `index.html` (renders markdown in the modal).
- Fonts: **Inter** + **JetBrains Mono** from Google Fonts (via `<link>` in `index.html`).
- Brand color matches the Telepro app: brand blue `#2563eb` (Tailwind `brand-500`),
  `#1d4ed8` (600), `#1e40af` (700). Defined as CSS variables at the top of `css/main.css`.
- A `.nojekyll` file disables Jekyll processing on Pages.

## Folder structure
briefing/ (this repo root) ├── index.html 8 full-screen sections + doc modal ├── .nojekyll disables Jekyll on GitHub Pages ├── .gitignore ignores .DS_Store, *.log, .smoke.mjs ├── css/ │ ├── main.css theme (CSS vars), layout, components, modal + doc index │ ├── animations.css keyframes, animated backgrounds, reduced-motion, markdown styles │ └── responsive.css mobile-first breakpoints ├── js/ │ ├── content-loader.js → window.TeleproDocs — loads docs into modal + styled doc index │ ├── animations.js → window.TeleproAnim — anime.js reveals, counters, SVG draw, parallax │ ├── interactions.js → window.TeleproInteract — injects feature cards/badges, hover, motion toggle, doc triggers │ └── main.js orchestration: scroll progress, nav active state, smooth scroll, modal close ├── lib/ │ └── anime.min.js anime.js v3.2.1 (vendored) ├── content/ self-contained docs the modal loads │ ├── README.md docs index │ ├── technical/ architecture, api-reference, database-schema, │ │ deployment-guide, performance-optimization, implementation-roadmap │ └── non-technical/ overview, use-cases, features-benefits, getting-started, faq ├── assets/ images / videos / fonts (placeholders + README) └── README.md how to run / deploy / customize



## The 8 sections (in `index.html`)

1. **Hero** — split-text title, typewriter tagline, animated orb background.
2. **Problem** — pain points slide in.
3. **Solution** — receive → assign → locate → dispatch flow + a real API snippet.
4. **Features** — hover-pop cards (injected by JS); click a card → opens its doc.
5. **Architecture & stack** — animated SVG diagram (click a layer → docs),
   shimmering tech badges, count-up metrics.
6. **Use cases** — "a day on the warehouse floor" case cards.
7. **Roadmap** — vertical timeline, current phase highlighted.
8. **Call to action** — doc buttons + demo credentials + footer.

## How the docs / modal system works (IMPORTANT)

- The docs live locally in `content/` so the folder is fully self-contained and
  portable. The briefing fetches these `.md` files at runtime with `fetch()`.
- **`content-loader.js`** holds a `DOCS` catalog object. Each entry has:
  `layer` ("technical" | "non-technical"), `path` (relative, e.g.
  `content/technical/architecture.md`), `title`, `icon`, `blurb`.
- Public API on `window.TeleproDocs`:
  - `open(key, opts)` — render a single doc in the modal (`opts.fromIndex` adds a
    "← All documentation" back link).
  - `openIndex()` — render the styled documentation **index**: a card grid grouped
    by Technical / Non-technical. Clicking a card opens that doc with a back link.
  - `close()`, `has(key)`, `map` (alias of the catalog).
- **All doc links go through the modal** — nothing navigates to a raw `.md` file.
  This is deliberate: GitHub Pages serves `.md` as raw text, so direct links look
  broken. Triggers are wired by event delegation in `interactions.js`:
  - `data-doc="<key>"` on a button/link → opens that doc.
  - `data-doc-index` on a button/link → opens the styled index.
- Because it uses `fetch()`, the site must be served over **HTTP**, not `file://`.
  There is a graceful fallback message + raw link if a fetch fails.

## Accessibility & motion

- A **Motion** toggle in the top bar disables animations (persisted in
  `localStorage` under `telepro_motion`). Adds `.anim-off` to `<html>`.
- Respects OS `prefers-reduced-motion` automatically.
- All scroll-reveal elements have a static fallback (visible if JS fails).
- Feature cards are keyboard-focusable (Enter/Space); modal closes on Escape.

## Run locally

The site fetches markdown at runtime, so serve over HTTP from inside this folder:

```bash
python3 -m http.server 8080
# open http://localhost:8080/
Any static server works (e.g. npx serve .).

Deploy (GitHub Pages)
Already configured to serve main branch root. To ship changes:

bash

git add .
git commit -m "..."
git push
# Pages rebuilds automatically (~1 min)
Verification approach used previously
There's no test framework. Changes were verified with a temporary headless jsdom smoke test (created as .smoke.mjs, run with Node, then deleted). It booted index.html in jsdom, stubbed fetch/IntersectionObserver/matchMedia, loaded the scripts, and asserted: scripts expose their globals, feature cards + stack badges inject, the doc index renders 11 cards in 2 groups, cards map to known docs, opening a card shows a back link, back returns to the index, and no element links to a raw .md. .smoke.mjs is gitignored. (jsdom was borrowed from the old monorepo's node_modules; a fresh copy would need npm i -D jsdom or just manual browser testing.)

About Telepro WMS itself (subject of the briefing content)
The docs in content/ describe the real app (a separate project):

Web (React 18, TypeScript, Redux Toolkit + RTK Query, Tailwind, Vite, jsbarcode, ZXing camera scanning). Deploys to a static host.
API (NestJS 10 + Prisma 5 + PostgreSQL). Global route prefix /api, JWT auth (bcrypt + passport-jwt), global ValidationPipe. Deploys to Railway.
Shared types package @wms/types (client/server contract).
Data models: User, Zone, Bin, Item, Job, Movement. Every state change writes a Movement (audit trail).
Aging thresholds: yellow at 90 days (~3 months), red at 180 days (~6 months).
Warehouse zones: Alpha, Beta, Charlie, Delta, Echo.
Demo logins: admin@telepro.demo / demo1234, worker@telepro.demo / demo1234.
Screens: Dashboard, Receive, Inventory, Jobs, Damaged, Barcodes, Map.
If the Telepro app changes, update the corresponding markdown in content/ so the briefing stays accurate.

Customizing
Theme: CSS variables at the top of 
main.css
.
Feature cards / tech badges: FEATURES and STACK arrays in 
interactions.js
.
Docs catalog (index cards + modal): the DOCS object in 
content-loader.js
 (add/rename entries here; set layer, path, title, icon, blurb).


A couple of practical notes for the move:

- After you copy the folder out, the existing `.git` directory inside `briefing/` comes with it — so the new location is already the tracked repo, remote and all. Just `cd` in and `git status` to confirm it's clean and pointed at `origin`.
- In the **old** monorepo, `briefing/` is gitignored, so removing the folder there won't show up as a git change — nothing to clean up on that side.

Want me to also drop this into a file (e.g. `briefing/CONTEXT.md`) so it travels with the folder, or would