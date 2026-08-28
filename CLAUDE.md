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
`PageAmbience`, `CursorGlow`, `NavBar`, then `FloatingCta` at the end. Adding or reordering a
section means editing that list; there is no route or config table.

Each section component is self-contained: `<template>` with `<section id="…" class="section">`
> `.wrap`, a `<script setup>` holding its content as plain const arrays (icon/tone/title/desc
objects), and `<style scoped>` for anything not covered by the shared classes. Content lives
next to the markup that renders it — there is no separate content/data layer.

**Three things must stay in sync manually:**
- `NavBar.vue`'s `links` array ↔ the `id` on each `<section>`. NavBar resolves the ids on mount
  and drives the anchor jumps, the active-link highlight, and the mobile menu's list from them.
  Not every section is a link: nothing links to `#hero` any more — it was the footer's
  "หน้าแรก" target, and the footer is gone. Both CTAs (the bar's and the menu's) point at
  `#architecture`.
- `ClosingCtaSection.vue`, `StatsSection.vue` and `SiteFooter.vue` exist but are **not** mounted
  in `App.vue`. Treat them as parked, not dead, until told otherwise. (StatsSection — the
  6+/5+/6+/2+ counter strip — used to sit between Hero and Background; SiteFooter was the dark
  four-column footer with the credit line. Both were removed from the page on request.)
  `TeamSection` is therefore the last block on the page and carries the bottom padding the footer
  used to own — safe-area clearance, plus room under 768px for the `.fab` pill.
- Two blocks deliberately opt out of the `.section` class — `HeroSection` is `.hero` and the
  parked `StatsSection` is `.stats-section` — so anything keyed off `.section` in `style.css` has to
  name them too. Today that is the seam (`.section::before, .stats-section::before`) and the
  z-index lift that keeps content above the cursor glow (`.section > .wrap, .stats-section > .wrap`).
  A new non-`.section` block needs adding to those selector lists by hand.

**Styling.** `src/style.css` is the whole design system: `:root` tokens plus the shared classes
(`.section`, `.wrap`, `.card`, `.grid`/`.g2`–`.g5`, `.eyebrow`, `.btn*`, `.icon-tile`, `.h3t`,
`.p-sub`, `.grad-text`, `.tabular`). Scoped styles handle only per-section layout. New shared
visual language goes in `style.css`; one-off tweaks stay scoped. The look is dark glass over a
lit indigo void: every `.section--dark/light/muted` modifier resolves to `background: transparent`,
so the page reads as one continuous surface and the *only* thing separating sections is the seam
hairline (`.section::before`, a gradient that glows toward the middle rather than a flat 1px rule).
The colour under all of it comes from `PageAmbience` (below), not from any section. Fonts come from the one Google Fonts link in `index.html` — Inter + Noto Sans Thai for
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
  stuck in its lifted state. A phone gets the *equivalent* payload instead, from the touch
  effect stack below — never assume a coarse pointer is meant to see a plainer page.
- `--ease-out` / `--ease-dur` are the single easing pair for interactive transitions; `--ease-spring`
  is the entrance-only curve (see Motion below) and does not belong on hovers.
- **The keyboard focus ring is one bare `:focus-visible` rule** near the top of `style.css` — an
  `outline` in `--blue-200` at a 3px offset. Nothing in the project sets `outline: none`, so it
  replaces the browser default rather than patching over a removed one. `outline`, not a `box-shadow`
  ring: modern browsers follow the element's own `border-radius`, so a pill button gets a pill ring
  and a round one gets a circle for free, and it never fights the hover/`.is-lit` shadows already on
  those elements. `--blue-200` because the ring has to clear both the near-black void *and* the nav
  bar's violet glass. Two elements need their own offset, and both for the same reason: **a scroll
  container clips on both axes** — `overflow-x: auto` computes `overflow-y` to `auto` and vice versa.
  `.nav-links` scrolls sideways, so it carries `padding: 8px 0` with a matching `margin: -8px 0` that
  keeps the bar's measured height (and `--nav-h`) exactly what it was; `.navmenu__links` scrolls
  vertically and its rows are full width, so no padding could clear their left and right edges and
  that ring is drawn *inside* the row with a negative offset. Any new focusable element inside a
  scroll container needs the same check.
- `NavBar` measures itself and publishes `--nav-h` on `:root`; `.section`'s `scroll-margin-top`
  reads it, so anchor jumps clear the bar however many rows it wraps onto.
- Phone-width overrides drop effects that are *expensive and invisible*, not effects in general:
  `backdrop-filter` on `.card` under 900px (there is nothing behind a card but the flat void, so
  the blur buys no depth) and halved blur radii on the hero glows. Where an effect is dropped the
  look is paid back in paint instead — under 900px `.card` swaps its flat tint for the layered
  specular-sheet + violet-bloom gradient the hero's ledger panel uses. The hero's own panel keeps
  its blur on a phone, because it *does* sit over the aurora.
- **A media query adds no specificity.** Phone overrides for a selector must sit *after* that
  selector's base rule in the file, or the base rule wins. `HeroSection.vue` keeps its
  `.mock-float` / `.hero-visual` phone rules in a second `@media (max-width: 900px)` block near
  the bottom for exactly this reason — don't tidy them up into the first one.
- `.wrap` sets `--wrap-pad` per breakpoint and pads with `max(var(--wrap-pad), env(safe-area-inset-*))`.
  `NavBar`, the menu overlay, `FloatingCta` and the page's last section do the same on their own
  edges, so notched phones don't clip content in landscape or under the home indicator.

**Page backdrop.** `PageAmbience.vue` is the whole page's background: one `position: fixed;
z-index: -1` layer holding a dark→indigo wash, three oversized drifting aurora blobs and 14 light
specks. It is fixed on purpose — content travels *through* the light as you scroll, so a card lit
indigo at the bottom of the screen is dark by the top, and the whole page costs one composited
layer instead of a background per section. `body` keeps `background: var(--bg-void)`; it propagates
to the canvas, so it sits under the negative-z layer and is what an overscroll bounce shows.
Three things to keep in mind when touching it:
- **The wash has a contrast ceiling.** `--ink-mute` (#767C93) small print rides over it, so the
  indigo end stops at `#17123C` — well short of `--blue-800` — and a vignette pulls the edges back
  toward the void. Lightening the wash is a legibility change, not a colour change; check `.p-sub`
  against the *bottom* of the viewport, where the gradient is lightest.
- **The hero still owns the loud version.** `HeroSection` keeps its own brighter gradient, but on a
  masked `.hero::before` that fades out over its last 42%, so it melts into the page wash instead
  of ending on a hard line. Its aurora/grid/scan/particle layers paint after that pseudo-element in
  DOM order and so stay at full strength on top of it.
- The two inner layers get a slow scroll counter-drift written straight to `element.style.transform`
  from one rAF-throttled handler — deliberately not a CSS custom property, which would invalidate
  style for all 14 specks every frame. The blobs' own cycles are 26–41s: this sits behind the whole
  page, so a cycle short enough to notice is one you notice all day.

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

**Overlay focus (`src/a11y.js`).** Both overlays — the nav menu and the diagram lightbox — declare
`aria-modal`, which promises a screen reader that nothing behind them is reachable. `createFocusTrap`
is what keeps that promise: it holds Tab inside the overlay, wrapping at both ends, and hands focus
back on the way out. Points worth keeping:
- It takes a *function* returning the root, not the element — both overlays are `v-if`'d inside a
  `<Teleport>`, so the node does not exist when the trap is created, and `activate()` is called from
  `nextTick`.
- `release({ to })` names the trigger explicitly rather than trusting the `document.activeElement`
  captured at open time, because **Safari does not focus a `<button>` on click** — there the captured
  value is `<body>`, and restoring to it would dump the visitor at the top of the page.
- Links inside the menu close it with `{ restoreFocus: false }`: they navigate as well as close, and
  pulling focus back to the burger would undo the jump. Dismissing (Esc, close button, backdrop)
  keeps the default and restores.
- The burger's `aria-label` stays `"เมนู"` in both states — `aria-expanded` carries open vs closed,
  and a label that also said "เปิด" would have the state announced twice, once wrong.
- The lightbox image is the zoom toggle, and carries `role="button"` + `tabindex="0"` +
  Enter/Space handlers rather than being wrapped in a real `<button>`. That is deliberate: its
  fit-to-screen sizing is `max-width`/`max-height: 100%` resolved against `.lightbox__stage`, and an
  intermediate wrapper with `height: auto` would leave those percentages nothing to resolve against.

**`SnapRow.vue`** turns a grid into a swipeable snap carousel with dot indicators under 640px,
and is a plain grid above it — pass the desktop grid classes as `track-class`. The dot strip is a
`role="group"` of buttons with `aria-current` on the snapped one, **not** a `tablist` of `tab`s:
tabs promise a matching `tabpanel` each, and the slides are cards in a scroll track, not panels
being swapped. Two gotchas it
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

**Touch effect stack.** Everything pointer-driven — `v-tilt`, `CursorGlow`, every `:hover`
payload — is dead on a phone, which used to leave one there with nothing but the reveal fade.
`initTouchPolish()` (called once from `App.vue`'s `onMounted`, after the whole page is up, so a
single `querySelectorAll('.card')` catches every card) wires up the replacements, and returns
immediately unless `isLightMotionDevice()`:
- **Scroll-lit cards** — `.scroll-lit` + an IntersectionObserver with a `-34%` top/bottom
  rootMargin toggles `.is-lit` while a card crosses the middle band of the screen: the border ring
  the desktop draws with the cursor, positioned by the card's own travel instead. It is a
  two-state class transition, *not* a per-frame paint — keep it that way or a grid of these will
  jank. `.feature-card` clips to its rounded box for the colour stripe, so its ring is pulled
  inside the border (`inset: 0`) by a rule of its own.
- **Tap feedback** — one delegated `pointerdown` on `document` adds `.is-pressed` and drops a
  `.tap-ripple` node that removes itself on `animationend`. `PRESSABLE` is the selector list;
  `spawnRipple` promotes a statically positioned target to `relative` itself, so adding to that
  list needs no matching CSS.
- **`CursorGlow`** stops being dead weight: on a coarse pointer it adds `.cursor-glow--drift` and
  drives its position from *document* scroll progress through two offset sines, so the halo wanders
  the void under a thumb.
- **`NavBar`** paints a reading-progress hairline on its bottom edge, driven from `measure()` as a
  `scaleX` — never a width, which would lay out every frame.
- **`SnapRow`** lights the snapped slide (`.is-snap-active`, toggled in its scroll handler) — the
  carousel's answer to a hover state, which a swipe never produces.

**Motion** (`src/motion.js`, registered as global directives in `main.js`):
- `v-reveal` / `v-reveal="3"` (stagger index → 90ms steps) / `v-reveal="{ delay }"` — IntersectionObserver
  fade + spring-rise, plus a scroll sweep that catches elements a fast flick carried past the observer.
  Section heads are staggered by hand so the copy cascades rather than landing as one block: eyebrow
  `v-reveal`, `.section-title` `v-reveal="1"`, each following `.kicker` `2`, `3`, … Grids keep their
  own `v-reveal="i"` counting from 0.
- `v-tilt` — pointer-tracking 3D tilt with a border light source (`.tilt` in style.css).
- `v-parallax` / `v-parallax="70"` / `v-parallax="{ y, x }"` — drift against the scroll. Writes
  `--par-y`/`--par-x`, which `.parallax` turns into a translate; transform only, so it composites.
  It rides the shared scroll driver: `registerScrollTarget(el, apply)` puts an element on one rAF
  loop that hands back `p`, its travel through the viewport (0 = top on the bottom edge, 1 = bottom
  past the top edge), and an IntersectionObserver keeps the per-frame work to what is near the
  screen. `apply` is also called once at registration, so an element already on screen at load
  starts at its true offset instead of snapping to it. Use this driver for anything new that needs
  a per-frame scroll value — don't add a second `scroll` listener.
- `countUp(target, onTick, duration)` and `onEnterView(el, cb, threshold)` for stat/number
  animations (`StatsSection`, `FlowDiagram`, `SnapRow` all use `onEnterView`).
- `CursorGlow.vue` is the violet halo, mounted once at the top of `App.vue`. It is
  `position: fixed; z-index: 0` and always rendered, staying at `opacity: 0` until something drives
  it — a pointer on the desktop, document scroll on a phone (see the touch effect stack) — which is
  why it needs no `v-if`.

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

The hero is the one place that pays for atmosphere on a phone too: `.mock-float` chips, the
particle field (16 of 26) and all three aurora blobs survive there. The chips tuck into the ledger
panel's corners and `.hero-visual`'s phone padding is what keeps them clear of its first and last
line of type — change the chip size or the `floatCardShort` swing and that padding has to follow.
`.hero-grid-lines` splits the mask (parent) from the pan (inner `<span>`) so the grid can travel on
a `transform` instead of `background-position`, which repainted the whole hero every frame.

**Images.** `web/public/images/` served from absolute `/images/…` paths. Diagram images open in a
`<Teleport>`ed lightbox in `ArchitectureSection.vue` because their labels are unreadable at phone
width. They are **WebP at quality 92**, converted from the PNG exports (2.4 MB → 291 KB): the
sources carry ~63k distinct colours, so lossless only reached 60-70% while q92 reaches ~12% with no
visible difference to the Thai labels at 100%. Anything lossier starts to ring around the text.
Each entry in the `diagrams` array carries its true pixel `w`/`h`, bound to the `width`/`height`
attributes on both the grid image and the lightbox one — the CSS keeps `height: auto`, so those only
supply the aspect ratio and stop the grid reflowing as each lazy image lands.

**Head assets.** The favicon and the social-preview card are generated, not hand-drawn, and their
sources live in `web/tools/`:
- `favicon.svg` is the site's own brand mark — `i-logo` from `IconSprite.vue`, the two arrows running
  opposite ways that stand for รายรับ / รายจ่าย — on a violet tile. It is white rather than the
  semantic credit/debit pair on purpose: at a 16px tab size green and red blur into each other. The
  OG card carries the colour semantics instead.
- `tools/icon-rounded.html` → `favicon-32.png` (rounded, transparent corners),
  `tools/icon-square.html` → `apple-touch-icon.png` (full-bleed; iOS applies its own squircle mask,
  so baked-in corners would be clipped twice), `tools/og-image.html` → `og-image.png` (1200×630).
- Regenerate by screenshotting each with headless Chrome. Two gotchas it already works around:
  the wrapper pins its `<svg>` with `position: fixed; inset: 0`, because a normal-flow one picks up
  a stray viewport offset in headless; and small `--window-size` values render wrong, so the icons
  are drawn large and reduced by a **whole-number** factor (512→32, 540→180).
- `index.html`'s `og:url` / `og:image` / `canonical` must be **absolute** URLs or LINE, Facebook and
  X will not fetch the card. They are grouped under one comment at the top of `<head>` as the single
  place to edit when the deploy domain changes.

## Import offer

An OpenAI Codex config exists at `~/.codex/config.toml`. Reply `/import` to scan and list what's
importable (MCP servers, slash commands, subagents, skills, instructions), then
`/import --yes=<digest>` (the scan output names the digest) to apply the user-level items.
