/**
 * Shared motion helpers for the landing page.
 *
 * Everything here degrades to "no motion, final state" when the visitor asks for
 * reduced motion, and the pointer-driven effects (tilt, cursor glow) stay off on
 * touch/small screens so phones only ever pay for opacity+transform work.
 */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Coarse pointer or narrow viewport — skip the heavier pointer-driven effects. */
export const isLightMotionDevice = () =>
  window.matchMedia('(hover: none)').matches || window.innerWidth < 900

export const isMotionOff = () => prefersReducedMotion()

/* ------------------------------------------------------------------ reveal */

let revealObserver = null
const pendingReveals = new Set()
let sweepQueued = false

/** Anything whose top has crossed this line counts as "seen". */
const revealLine = () => window.innerHeight * 0.92

function markRevealed(el) {
  el.classList.add('is-revealed')
  pendingReveals.delete(el)
  if (revealObserver) revealObserver.unobserve(el)
  if (!pendingReveals.size) window.removeEventListener('scroll', queueSweep)
}

/* A fast flick or an anchor jump can carry elements past the viewport between
   observer callbacks, leaving them stuck invisible. This sweep re-checks
   whatever is still pending on each scroll frame and catches those. */
function sweepReveals() {
  sweepQueued = false
  const line = revealLine()
  for (const el of [...pendingReveals]) {
    if (el.getBoundingClientRect().top < line) markRevealed(el)
  }
}

function queueSweep() {
  if (sweepQueued) return
  sweepQueued = true
  requestAnimationFrame(sweepReveals)
}

function getRevealObserver() {
  if (revealObserver) return revealObserver
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) markRevealed(entry.target)
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  )
  return revealObserver
}

/**
 * v-reveal            → fade + rise once the element scrolls into view
 * v-reveal="3"        → same, staggered by 3 steps
 * v-reveal="{ delay: 240 }"
 */
export const vReveal = {
  mounted(el, binding) {
    if (isMotionOff()) {
      el.classList.add('is-revealed')
      return
    }
    const value = binding.value
    const delay =
      typeof value === 'number'
        ? value * 90
        : (value && value.delay) || 0
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`)
    el.classList.add('reveal')
    if (!pendingReveals.size) window.addEventListener('scroll', queueSweep, { passive: true })
    pendingReveals.add(el)
    getRevealObserver().observe(el)
  },
  unmounted(el) {
    pendingReveals.delete(el)
    if (revealObserver) revealObserver.unobserve(el)
    if (!pendingReveals.size) window.removeEventListener('scroll', queueSweep)
  }
}

/* -------------------------------------------------------------------- tilt */

const TILT_MAX = 6 // degrees — small enough to read as depth, not as a toy

/**
 * v-tilt → perspective tilt toward the pointer plus a light source that tracks
 * it along the card border (see `.tilt` in style.css).
 */
export const vTilt = {
  mounted(el) {
    if (isMotionOff() || isLightMotionDevice()) return

    el.classList.add('tilt')
    let frame = 0

    const onMove = (event) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const rect = el.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width
        const py = (event.clientY - rect.top) / rect.height
        el.style.setProperty('--tilt-x', `${(0.5 - py) * 2 * TILT_MAX}deg`)
        el.style.setProperty('--tilt-y', `${(px - 0.5) * 2 * TILT_MAX}deg`)
        el.style.setProperty('--mx', `${px * 100}%`)
        el.style.setProperty('--my', `${py * 100}%`)
      })
    }

    const onEnter = () => el.classList.add('is-tilting')
    const onLeave = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      el.classList.remove('is-tilting')
      el.style.setProperty('--tilt-x', '0deg')
      el.style.setProperty('--tilt-y', '0deg')
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el._tiltCleanup = () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (frame) cancelAnimationFrame(frame)
    }
  },
  unmounted(el) {
    if (el._tiltCleanup) el._tiltCleanup()
  }
}

/* ------------------------------------------------------------ count-up ---- */

/** Ease-out count from 0 → target, calling `onTick` with each rounded value. */
export function countUp(target, onTick, duration = 1100) {
  if (isMotionOff()) {
    onTick(target)
    return
  }
  const start = performance.now()
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    onTick(Math.round(target * eased))
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

/** Fire `callback` the first time `el` scrolls into view. */
export function onEnterView(el, callback, threshold = 0.35) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        callback()
        observer.disconnect()
      })
    },
    { threshold }
  )
  observer.observe(el)
  return observer
}

/* ------------------------------------------------- scroll-linked driver --- */

/*
 * One rAF loop drives every scroll-linked effect on the page. Elements register
 * an `apply(p)` callback and an IntersectionObserver keeps the per-frame work
 * to whatever is actually near the viewport, so a page with thirty registered
 * targets still only measures the handful on screen.
 *
 * `p` is the element's travel through the viewport: 0 when its top sits on the
 * bottom edge, 1 once its bottom has cleared the top edge.
 */

const scrollTargets = new Map()
const liveTargets = new Set()
let scrollObserver = null
let scrollFrame = 0
let scrollBound = false

function progressOf(el) {
  const vh = window.innerHeight || 1
  const rect = el.getBoundingClientRect()
  const span = vh + rect.height
  if (span <= 0) return 0
  const p = (vh - rect.top) / span
  return p < 0 ? 0 : p > 1 ? 1 : p
}

function scrollTick() {
  scrollFrame = 0
  for (const el of liveTargets) {
    const apply = scrollTargets.get(el)
    if (apply) apply(progressOf(el), el)
  }
}

function queueScrollTick() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(scrollTick)
}

function getScrollObserver() {
  if (scrollObserver) return scrollObserver
  scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) liveTargets.add(entry.target)
        else liveTargets.delete(entry.target)
      })
      queueScrollTick()
    },
    // a margin either side so an element is already tracked by the time the
    // first pixel of it shows, and never pops into position
    { rootMargin: '25% 0px 25% 0px' }
  )
  return scrollObserver
}

export function registerScrollTarget(el, apply) {
  if (isMotionOff()) return
  scrollTargets.set(el, apply)
  getScrollObserver().observe(el)
  if (!scrollBound) {
    scrollBound = true
    window.addEventListener('scroll', queueScrollTick, { passive: true })
    window.addEventListener('resize', queueScrollTick, { passive: true })
  }
  // seed the value immediately: anything already on screen at load must start
  // at its true offset rather than snapping to it on the first scroll
  apply(progressOf(el), el)
}

export function unregisterScrollTarget(el) {
  scrollTargets.delete(el)
  liveTargets.delete(el)
  if (scrollObserver) scrollObserver.unobserve(el)
}

/**
 * v-parallax          → drifts 40px against the scroll
 * v-parallax="70"     → same, with a 70px throw
 * v-parallax="{ y, x }"
 *
 * Writes `--par-y` / `--par-x`, which `.parallax` in style.css turns into a
 * translate. Transform only — it composites, so it stays cheap on a phone.
 */
export const vParallax = {
  mounted(el, binding) {
    if (isMotionOff()) return
    const value = binding.value
    const opts = typeof value === 'number' ? { y: value } : value || {}
    const y = opts.y == null ? 40 : opts.y
    const x = opts.x || 0
    el.classList.add('parallax')
    registerScrollTarget(el, (p) => {
      // +1 as the element enters from below, -1 as it leaves past the top
      const t = (p - 0.5) * -2
      el.style.setProperty('--par-y', `${(t * y).toFixed(2)}px`)
      if (x) el.style.setProperty('--par-x', `${(t * x).toFixed(2)}px`)
    })
  },
  unmounted: (el) => unregisterScrollTarget(el)
}

/* ------------------------------------------------------- touch polish ---- */

/*
 * A phone has no cursor, so every pointer-driven effect on this page — tilt,
 * the cursor halo, every `:hover` payload — is dead weight there. These are the
 * touch equivalents: light driven by scroll position instead of a pointer, and
 * feedback driven by the finger instead of a hover.
 */

let litObserver = null

function getLitObserver() {
  if (litObserver) return litObserver
  litObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-lit', entry.isIntersecting))
    },
    // only the middle band of the screen counts as "lit", so cards light up as
    // they pass the centre and dim again on the way out
    { rootMargin: '-34% 0px -34% 0px' }
  )
  return litObserver
}

/** Elements that answer a finger the way `:hover` answers a cursor. */
/* `.nav-cta` is here for the tablet case: it is on screen from 980px up, which a
   landscape tablet clears with no cursor at all, so its hover payload never
   fires there and the tap has to answer instead. */
const PRESSABLE = '.card, .btn, .fab, .hero-tag, .ledger-slip, .navmenu__links a, .snaprow__dot, .nav-cta'

function spawnRipple(el, clientX, clientY) {
  // the ripple is absolutely positioned inside its target, so a statically
  // positioned one would resolve it against some far-off ancestor and wash the
  // whole overlay instead of the item. Promote it rather than chasing the
  // selector list every time something new is added to PRESSABLE.
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
  const rect = el.getBoundingClientRect()
  const x = clientX - rect.left
  const y = clientY - rect.top
  // reach the furthest corner from the touch point, so the wash always fills
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))

  const clip = document.createElement('span')
  clip.className = 'tap-ripple'
  const dot = document.createElement('i')
  dot.style.cssText = `left:${x}px;top:${y}px;width:${radius * 2}px;height:${radius * 2}px`
  clip.appendChild(dot)
  el.appendChild(clip)

  const drop = () => clip.remove()
  dot.addEventListener('animationend', drop, { once: true })
  // belt and braces: a backgrounded tab never fires animationend
  setTimeout(drop, 1200)
}

function initTapFeedback() {
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.target.closest) return
      const el = event.target.closest(PRESSABLE)
      if (!el) return
      el.classList.add('is-pressed')
      spawnRipple(el, event.clientX, event.clientY)
      const release = () => {
        el.classList.remove('is-pressed')
        window.removeEventListener('pointerup', release)
        window.removeEventListener('pointercancel', release)
      }
      window.addEventListener('pointerup', release, { passive: true })
      window.addEventListener('pointercancel', release, { passive: true })
    },
    { passive: true }
  )
}

/**
 * Wire up the touch-only effect stack. Called once from `App.vue`, after the
 * whole page has mounted, so a single query catches every card on it.
 */
export function initTouchPolish() {
  // a desktop already answers the pointer with hover and tilt — a press ripple
  // there would only fight the tilt transform for the same element
  if (isMotionOff() || !isLightMotionDevice()) return
  initTapFeedback()
  const observer = getLitObserver()
  document.querySelectorAll('.card').forEach((card) => {
    card.classList.add('scroll-lit')
    observer.observe(card)
  })
}
