<template>
  <div ref="rootEl" class="ambience" aria-hidden="true">
    <div class="ambience__wash"></div>

    <div ref="fieldEl" class="ambience__field">
      <span class="ambience__blob ambience__blob--violet"></span>
      <span class="ambience__blob ambience__blob--indigo"></span>
      <span class="ambience__blob ambience__blob--cyan"></span>
    </div>

    <div v-if="showSpecks" ref="speckEl" class="ambience__specks">
      <span v-for="s in specks" :key="s.id" class="ambience__speck" :style="s.style"></span>
    </div>
  </div>
</template>

<script setup>
/**
 * The page's backdrop, mounted once at the top of `App.vue`.
 *
 * The hero used to be the only lit surface on the page — everything below it
 * was the flat void — which read as the atmosphere running out one screen in.
 * This is that atmosphere for the whole document: one `position: fixed` layer
 * behind all content (`z-index: -1`), so every screen gets the same dark-to-
 * indigo wash, drifting aurora and light specks the hero opens with, for the
 * cost of a single composited layer rather than a per-section background.
 *
 * Because it is fixed, content travels *through* the light as you scroll — a
 * card lit indigo at the bottom of the screen is dark by the top. The two inner
 * layers add a slow counter-drift on top of that so the backdrop never sits
 * perfectly still under a moving page.
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { isMotionOff } from '../motion'

const rootEl = ref(null)
const fieldEl = ref(null)
const speckEl = ref(null)

// mounted rather than rendered up-front so the specks never land in the first
// paint — the wash and the blobs are what the page opens on
const showSpecks = ref(false)

/* Laid out once at setup: fixed positions in the viewport, each with its own
   brightness and drift, so nothing recalculates while scrolling. Fewer than the
   hero's 26 — these are on screen the whole way down, not for one screen. */
const specks = Array.from({ length: 14 }, (_, id) => {
  const size = 2 + ((id * 5) % 4)
  return {
    id,
    style: {
      left: `${(id * 61) % 96}%`,
      top: `${(id * 43) % 90}%`,
      width: `${size}px`,
      height: `${size}px`,
      '--o': (0.16 + ((id * 17) % 30) / 100).toFixed(2),
      '--dx': `${-14 + ((id * 9) % 30)}px`,
      animationDuration: `${11 + ((id * 5) % 9)}s`,
      animationDelay: `${-(id * 2.3).toFixed(1)}s`
    }
  }
})

let frame = 0
let onScroll = null

onMounted(() => {
  if (isMotionOff()) return
  showSpecks.value = true

  /* One rAF-throttled read of document progress, written straight to the two
     containers as transforms — no CSS custom property, which would invalidate
     style for every speck inside on each frame. */
  onScroll = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0
      if (fieldEl.value) fieldEl.value.style.transform = `translate3d(0, ${(-70 * p).toFixed(1)}px, 0)`
      if (speckEl.value) speckEl.value.style.transform = `translate3d(0, ${(-150 * p).toFixed(1)}px, 0)`
    })
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  if (onScroll) {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  }
  if (frame) cancelAnimationFrame(frame)
})
</script>

<style scoped>
/* Behind everything: `body` still paints `--bg-void` onto the canvas, which is
   what shows through an overscroll bounce, and this sits just above it. */
.ambience { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }

/* The wash is the part that has to stay honest about contrast: the small print
   (`--ink-mute`, #767C93) rides over it, so the indigo end stops well short of
   `--blue-800` and a vignette pulls the edges back down toward the void. */
.ambience__wash {
  position: absolute; inset: 0;
  background:
    radial-gradient(120% 76% at 50% 106%, rgba(91,79,224,0.30) 0%, rgba(91,79,224,0) 64%),
    radial-gradient(110% 60% at 50% -10%, rgba(124,108,255,0.10) 0%, rgba(124,108,255,0) 72%),
    linear-gradient(180deg, #08090D 0%, #0A0A15 36%, #100D26 70%, #17123C 100%);
}
.ambience__wash::after {
  content: ""; position: absolute; inset: 0;
  background: radial-gradient(124% 88% at 50% 44%, transparent 38%, rgba(4,4,9,0.55) 100%);
}

/* aurora: the hero's three lights, scaled to the viewport and dimmed — the hero
   keeps the bright version of this so it still opens louder than the rest */
.ambience__field { position: absolute; inset: -12%; will-change: transform; }
.ambience__blob {
  position: absolute; display: block; border-radius: 999px;
  filter: blur(110px); will-change: transform;
  animation: ambDrift 26s ease-in-out infinite alternate;
}
.ambience__blob--violet {
  width: max(380px, 46vw); aspect-ratio: 1; background: var(--blue-400); opacity: 0.13;
  top: -6%; right: -8%;
}
.ambience__blob--indigo {
  width: max(460px, 58vw); aspect-ratio: 1; background: #5B4FE0; opacity: 0.15;
  bottom: -14%; left: -10%; filter: blur(130px);
  animation-name: ambDrift2; animation-duration: 34s; animation-delay: -12s;
}
.ambience__blob--cyan {
  width: max(300px, 34vw); aspect-ratio: 1; background: #22D3EE; opacity: 0.07;
  top: 38%; left: 56%;
  animation-name: ambDrift3; animation-duration: 41s; animation-delay: -20s;
}

/* long, slow and offset — this one is behind the whole page, so any cycle short
   enough to notice would be a cycle you notice all day */
@keyframes ambDrift {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to   { transform: translate3d(-7%, 9%, 0) scale(1.18); }
}
@keyframes ambDrift2 {
  from { transform: translate3d(0, 0, 0) scale(1.06); }
  to   { transform: translate3d(11%, -8%, 0) scale(0.92); }
}
@keyframes ambDrift3 {
  from { transform: translate3d(-5%, 3%, 0) scale(0.94); }
  to   { transform: translate3d(8%, -7%, 0) scale(1.16); }
}

.ambience__specks { position: absolute; inset: 0; will-change: transform; }
.ambience__speck {
  position: absolute; border-radius: 999px; background: #CFC9FF;
  box-shadow: 0 0 8px rgba(167,155,255,0.85);
  opacity: var(--o);
  animation-name: ambSpeck;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  will-change: transform, opacity;
}
@keyframes ambSpeck {
  from { transform: translate3d(0, 18px, 0); opacity: calc(var(--o) * 0.35); }
  to   { transform: translate3d(var(--dx), -40px, 0); opacity: var(--o); }
}

@media (max-width: 900px) {
  /* same trade the hero makes: half the blur radius reads identically at this
     size and is the difference between a clean scroll and a stuttering one */
  .ambience__blob { filter: blur(58px); }
  .ambience__blob--indigo { filter: blur(70px); }
  .ambience__speck:nth-child(n + 9) { display: none; }
}

/* The wash is static and stays — it is the page's colour, not an animation.
   Only the moving parts go. */
@media (prefers-reduced-motion: reduce) {
  .ambience__blob { animation: none; }
  .ambience__specks { display: none; }
}
</style>
