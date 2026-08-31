# Telepro WMS — Interactive Briefing

An animated, scroll-driven walkthrough of Telepro WMS, powered by
[anime.js](https://animejs.com/). It's a gateway into the full documentation in
[`content/`](content/) — every feature card, the architecture diagram, and the
CTA buttons open the real markdown docs in a modal.

This folder is **fully self-contained**: it carries its own docs under
`content/` and doesn't depend on anything outside `briefing/`. You can deploy or
publish this directory as its own static site (or its own Git repository).

## Run it

The briefing fetches markdown from `content/` at runtime, so browsers block that
over `file://`. Serve it over HTTP from **inside this folder**:

```bash
# from briefing/
python3 -m http.server 8080
# then open http://localhost:8080/
```

Any static server works (e.g. `npx serve .`). Opening `index.html` directly
still shows the presentation and animations; only the in-modal doc loading needs
a server (there's a graceful fallback with a link to the raw file).

## Deploy

Point any static host (Vercel, Netlify, Railway static, GitHub Pages) at this
`briefing/` folder as the site root. No build step, no framework — just static
files plus `content/`.

## Structure

```
briefing/
├── index.html            # 8 full-screen sections + doc modal
├── css/
│   ├── main.css          # theme, layout, components (brand blue #2563eb)
│   ├── animations.css    # keyframes, backgrounds, reduced-motion, markdown
│   └── responsive.css    # mobile-first breakpoints
├── js/
│   ├── content-loader.js # loads docs into the modal (marked)  → window.TeleproDocs
│   ├── animations.js     # anime.js reveals, counters, SVG draw → window.TeleproAnim
│   ├── interactions.js   # feature/badge injection, hover, toggle → window.TeleproInteract
│   └── main.js           # orchestration: scroll, nav, modal
├── lib/
│   └── anime.min.js      # anime.js v3.2.1 (vendored, MIT)
├── content/              # the docs the modal loads (self-contained)
│   ├── README.md         # docs index
│   ├── technical/        # architecture, api, schema, deployment, perf, roadmap
│   └── non-technical/    # overview, use-cases, features, getting-started, faq
└── assets/               # images / videos / fonts (placeholders)
```

## Sections

1. **Hero** — split-text title, typewriter tagline, animated orb background.
2. **Problem** — pain points slide in.
3. **Solution** — the receive → assign → locate → dispatch flow + a real API
   snippet.
4. **Features** — hover-pop cards; click any card to open its docs.
5. **Architecture & stack** — animated SVG diagram (click a layer for docs),
   shimmering tech badges, count-up metrics.
6. **Use cases** — a day on the warehouse floor.
7. **Roadmap** — timeline with the current phase highlighted.
8. **Call to action** — doc links and the demo credentials.

## Animation techniques (anime.js)

- **Stagger text:** the hero title is split into `.char` spans and staggered in.
- **Scroll reveals:** an `IntersectionObserver` triggers per-section
  `anime()` reveals (fade-up, slide-left, elastic pop).
- **Counters:** metrics count up via an animated object + `update` callback.
- **SVG stroke draw:** the architecture connectors draw with
  `strokeDashoffset: [anime.setDashoffset, 0]`.
- **Parallax:** hero orbs follow the cursor.
- **Elastic hover:** cards pop with `easeOutElastic`.

## Accessibility & motion

- A **Motion** toggle in the top bar disables animation (persisted in
  `localStorage`).
- The OS `prefers-reduced-motion` setting is respected automatically — content
  is shown statically and transitions are neutralized.
- All reveal states have a static fallback, so content is readable even if
  JavaScript fails to load.
- Interactive cards are keyboard-focusable and respond to Enter/Space; the modal
  closes on Escape.

## Customizing

- **Theme:** edit the CSS variables at the top of `css/main.css` (the brand blue
  matches the app's Tailwind `brand` palette).
- **Features / badges:** edit the `FEATURES` and `STACK` arrays in
  `js/interactions.js`.
- **Doc links:** the `DOC_MAP` in `js/content-loader.js` maps keys (used in
  `data-doc`) to markdown paths.

## Assets

`assets/images`, `assets/videos`, and `assets/fonts` are placeholders. Fonts are
loaded from Google Fonts (Inter + JetBrains Mono); drop self-hosted files into
`assets/fonts` and swap the `<link>` in `index.html` if you prefer to avoid the
CDN.
