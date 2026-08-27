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
