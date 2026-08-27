# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from `web/` (the repo root holds only README/.gitignore):

```bash
cd web
npm install
npm run dev      # Vite dev server
npm run build    # -> web/dist
npm run preview  # serve the built output
```

There is no test runner, linter, or formatter configured — `vite build` is the only check.

## What this is

A single-page Vue 3 + Vite landing page presenting a university/agency poster project
("ระบบติดตามการชำระเงินของลูกค้า" — a customer payment tracking system). It is presentation
only: no router, no store, no backend calls, no TypeScript. All copy is Thai.

## Architecture

**Page assembly.** `App.vue` renders a flat list of section components in scroll order,
wrapped in page-level chrome that is not a section: `IconSprite` (the sprite `<defs>`),
`CursorGlow`, `NavBar`, then `SiteFooter` and `FloatingCta` at the end. Adding or reordering a
section means editing that list; there is no route or config table.

Each section component is self-contained: `<template>` with `<section id="…" class="section">`
> `.wrap`, a `<script setup>` holding its content as plain const arrays (icon/tone/title/desc
objects), and `<style scoped>` for anything not covered by the shared classes. Content lives
next to the markup that renders it — there is no separate content/data layer.

**Three things must stay in sync manually:**
- `NavBar.vue`'s `links` array ↔ the `id` on each `<section>`. NavBar resolves the ids on mount
  and drives the anchor jumps, the active-link highlight, and the mobile menu's list from them.
  Not every section is a link: `#hero` is only the footer's "หน้าแรก" target. Both CTAs
  (the bar's and the menu's) point at `#architecture`.
- `ClosingCtaSection.vue` and `StatsSection.vue` exist but are **not** mounted in `App.vue`.
  Treat them as parked, not dead, until told otherwise. (StatsSection — the 6+/5+/6+/2+ counter
  strip — used to sit between Hero and Background; it was removed from the page on request.)
- Two blocks deliberately opt out of the `.section` class — `HeroSection` is `.hero` and the
  parked `StatsSection` is `.stats-section` — so anything keyed off `.section` in `style.css` has to
  name them too. Today that is the seam (`.section::before, .stats-section::before`) and the
  z-index lift that keeps content above the cursor glow (`.section > .wrap, .stats-section > .wrap`).
  A new non-`.section` block needs adding to those selector lists by hand.

**Styling.** `src/style.css` is the whole design system: `:root` tokens plus the shared classes
(`.section`, `.wrap`, `.card`, `.grid`/`.g2`–`.g5`, `.eyebrow`, `.btn*`, `.icon-tile`, `.h3t`,
`.p-sub`, `.grad-text`, `.tabular`). Scoped styles handle only per-section layout. New shared
visual language goes in `style.css`; one-off tweaks stay scoped. The look is dark glass over a
near-black void: every `.section--dark/light/muted` modifier resolves to `background: transparent`,
so the page reads as one continuous surface and the *only* thing separating sections is the seam
hairline (`.section::before`, a gradient that glows toward the middle rather than a flat 1px rule). Fonts come from the one Google Fonts link in `index.html` — Inter + Noto Sans Thai for
body, `--font-display` (Chakra Petch) for headings, `--font-mono` (IBM Plex Mono) for the small
label/number bits (`.eyebrow__num`, the menu title).

Conventions the file encodes, worth preserving:
- **`credit` (green) / `debit` (red) are semantic**: money in vs. money out. `blue` is the neutral
  brand tone. The `tone` field on the data arrays feeds `tile-{tone}` / `feature-card--{tone}` /
  `flow-lane--{tone}` class names — don't pick these for decoration.
- `body` uses `overflow-x: clip`, not `hidden`: it contains the overflowing decorations without
  creating a scroll container, which would break the sticky nav.
- `.grid--pair-sm` is an opt-in on a grid whose cards are short and label-sized, keeping them 2-up
  under 640px instead of collapsing to a single long column. `.tabular` is for animated numbers,
  so a counting stat doesn't jitter as digit widths change.
- Every hover payload sits inside `@media (hover: hover)` so a phone tap doesn't leave a card
  stuck in its lifted state.
- `--ease-out` / `--ease-dur` are the single easing pair for interactive transitions; `--ease-spring`
  is the entrance-only curve (see Motion below) and does not belong on hovers.
- `NavBar` measures itself and publishes `--nav-h` on `:root`; `.section`'s `scroll-margin-top`
  reads it, so anchor jumps clear the bar however many rows it wraps onto.
- Phone-width overrides intentionally drop expensive effects (`backdrop-filter` on `.card` under
  900px, blur radii on glows).
- **A media query adds no specificity.** Phone overrides for a selector must sit *after* that
  selector's base rule in the file, or the base rule wins. `HeroSection.vue` keeps its
  `.mock-float` / `.hero-visual` hide rules in a second `@media (max-width: 900px)` block near
  the bottom for exactly this reason — don't tidy them up into the first one.
- `.wrap` sets `--wrap-pad` per breakpoint and pads with `max(var(--wrap-pad), env(safe-area-inset-*))`.
  `NavBar`, the menu overlay, `FloatingCta` and `SiteFooter` do the same on their own edges, so
  notched phones don't clip content in landscape or under the home indicator.

**Nav bar.** The active link is recomputed on every scroll frame from live `getBoundingClientRect()`
tops — the last section whose top has passed just under the bar wins — not from an
IntersectionObserver and not from cached `offsetTop`, so late webfonts and lazy images can't leave
a stale answer (`measure()` is also re-fired on `load` and `document.fonts.ready`). Between 640px
and the desktop breakpoint the link row still scrolls sideways, so `centerActiveLink()` nudges the
active link into the middle with `scrollLeft` — `scrollIntoView` would drag the page too.

**Mobile navigation.** Under 980px the inline `.nav-links` row is `display: none` and `NavBar`
shows a lone hamburger instead — no brand mark, matching the desktop bar, which carries none
either — opening a `<Teleport>`ed full-screen glass overlay. The body
scroll lock is applied *imperatively* (not via a `watch`) so it is released in the same tick as
the link click — a lock still in place when the browser runs the anchor's default action would
block the smooth scroll. `FloatingCta.vue` is the phone-only pill that appears once the hero is
0.75 viewports behind you; it hides at 980px, where the nav bar's own CTA takes over, and
`body.is-menu-open .fab` in `style.css` fades it out while the overlay is up so it doesn't glow
through the glass.

**`SnapRow.vue`** turns a grid into a swipeable snap carousel with dot indicators under 640px,
and is a plain grid above it — pass the desktop grid classes as `track-class`. Two gotchas it
already handles: the track is `position: relative` so a slide's `offsetLeft` is comparable to
`scrollLeft`, and `v-reveal` cards parked off the right edge never intersect the viewport, so
the row reveals all of its children at once when the row itself scrolls into view.

**`FlowDiagram.vue`** (inside `ArchitectureSection`) is the two-lane credit/debit pipeline that
converges on one notification sink. Its whole timeline is CSS: `onEnterView` flips a single
`is-drawn` class on the root, and every node/rail/spark reads its own `--d` index for the stagger
— there is no per-element JS. Under 780px the lanes turn vertical and the rails switch from
`scaleX` to `scaleY` (and the spark animation from `sparkRun` to `sparkFall`), so a layout change
there means changing both axes.

**Icons.** `IconSprite.vue` is one inline `<svg><defs>` of `<symbol id="i-…">` mounted once at the
top of `App.vue`; `TheIcon.vue` renders `<use href="#i-{name}">`. Adding an icon = adding a symbol
there. `TechLogo.vue` is separate — multi-color brand logos held as v-html strings, not sprite
symbols.

**Motion** (`src/motion.js`, registered as global directives in `main.js`):
- `v-reveal` / `v-reveal="3"` (stagger index → 90ms steps) / `v-reveal="{ delay }"` — IntersectionObserver
  fade + spring-rise, plus a scroll sweep that catches elements a fast flick carried past the observer.
  Section heads are staggered by hand so the copy cascades rather than landing as one block: eyebrow
  `v-reveal`, `.section-title` `v-reveal="1"`, each following `.kicker` `2`, `3`, … Grids keep their
  own `v-reveal="i"` counting from 0.
- `v-tilt` — pointer-tracking 3D tilt with a border light source (`.tilt` in style.css).
- `countUp(target, onTick, duration)` and `onEnterView(el, cb, threshold)` for stat/number
  animations (`StatsSection`, `FlowDiagram`, `SnapRow` all use `onEnterView`).
- `CursorGlow.vue` is the pointer-following violet halo, mounted once at the top of `App.vue`. It
  is `position: fixed; z-index: 0` and always rendered, staying at `opacity: 0` until a real
  pointer moves — which is why touch devices see nothing rather than needing a `v-if`.

Two guards run through everything: `isMotionOff()` (prefers-reduced-motion → jump to final state)
and `isLightMotionDevice()` (coarse pointer or <900px → skip pointer-driven effects entirely).
Any new animation should respect both. Note `.reveal` animates the standalone `translate` and
`scale` properties on purpose, leaving `transform` free for tilt and hover-lift on the same
element. Those two ride `--ease-spring` (overshoots its end value ~9%, which *is* the bounce)
while opacity stays on `--ease-out` in the same rule — an overshooting curve on opacity clamps at
1 and shows as a flat spot mid-fade, so never put opacity on `--ease-spring`.

The JS guards only cover JS-driven motion. Anything animated purely in CSS — the nav overlay's
staggered links, the `FloatingCta` transition, `FlowDiagram`'s rails and sparks, `.grad-text` —
carries its own `@media (prefers-reduced-motion: reduce)` block at the bottom of its `<style>`.
New CSS-only motion needs the same, or reduced-motion visitors still get it.

**Images.** `web/public/images/` served from absolute `/images/…` paths. Diagram images open in a
`<Teleport>`ed lightbox in `ArchitectureSection.vue` because their labels are unreadable at phone
width.

## Import offer

An OpenAI Codex config exists at `~/.codex/config.toml`. Reply `/import` to scan and list what's
importable (MCP servers, slash commands, subagents, skills, instructions), then
`/import --yes=<digest>` (the scan output names the digest) to apply the user-level items.
