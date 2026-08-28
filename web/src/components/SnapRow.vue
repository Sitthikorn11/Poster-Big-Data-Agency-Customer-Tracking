<template>
  <div class="snaprow">
    <div ref="trackEl" class="snaprow__track" :class="trackClass" @scroll.passive="onScroll">
      <slot />
    </div>
    <!-- `role="group"`, not `tablist`: tabs promise a matching `tabpanel` for
         every tab, and these dots have none — the slides are cards in a scroll
         track, not panels being swapped. A group of buttons with `aria-current`
         marking the snapped one describes what this actually is. -->
    <div v-if="slideCount > 1" class="snaprow__dots" role="group" :aria-label="label">
      <button
        v-for="n in slideCount"
        :key="n"
        type="button"
        class="snaprow__dot"
        :class="{ 'is-on': n - 1 === index }"
        :aria-current="n - 1 === index ? 'true' : undefined"
        :aria-label="`ไปที่รายการที่ ${n} จาก ${slideCount}`"
        @click="goTo(n - 1)"
      ><span></span></button>
    </div>
  </div>
</template>

<script setup>
/**
 * A grid on desktop, a swipeable snap carousel with dot indicators on a phone.
 *
 * The track keeps whatever grid classes it is handed (`track-class`), and the
 * phone-width rules below simply outrank them — so the desktop layout stays
 * exactly what the caller asked for and only the narrow layout changes.
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { isMotionOff, onEnterView } from '../motion'

defineProps({
  /** grid classes to hand the track at desktop widths, e.g. "grid g5" */
  trackClass: { type: String, default: '' },
  /** accessible name for the dot strip */
  label: { type: String, default: 'รายการ' }
})

const trackEl = ref(null)
const slideCount = ref(0)
const index = ref(0)

let frame = 0
let observer = null
let mq = null

const slides = () => (trackEl.value ? [...trackEl.value.children] : [])

/* The track is `position: relative`, so a child's offsetLeft is its position
   inside the scroll content — directly comparable to scrollLeft. */
function onScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const track = trackEl.value
    if (!track) return
    let best = 0
    let bestDistance = Infinity
    slides().forEach((slide, i) => {
      const distance = Math.abs(slide.offsetLeft - track.scrollLeft)
      if (distance < bestDistance) {
        bestDistance = distance
        best = i
      }
    })
    index.value = best
    // the snapped slide is lit, the rest sit back — the carousel's answer to a
    // hover state, which a swipe never produces
    slides().forEach((slide, i) => slide.classList.toggle('is-snap-active', i === best))
  })
}

function goTo(i) {
  const slide = slides()[i]
  if (!slide || !trackEl.value) return
  trackEl.value.scrollTo({ left: slide.offsetLeft, behavior: isMotionOff() ? 'auto' : 'smooth' })
}

/* `v-reveal` on the cards watches the *viewport*, so a card parked off the
   right edge of the carousel would never intersect and would stay at opacity 0
   — an apparently blank slide. In carousel mode we reveal the whole row at once
   when the row itself scrolls into view, keeping each card's own stagger delay. */
function revealAll() {
  slides().forEach((slide) => slide.classList.add('is-revealed'))
}

function onMediaChange(event) {
  if (event.matches) revealAll()
}

onMounted(() => {
  slideCount.value = slides().length
  mq = window.matchMedia('(max-width: 640px)')
  if (mq.addEventListener) mq.addEventListener('change', onMediaChange)
  if (!mq.matches) return
  observer = onEnterView(trackEl.value, revealAll, 0.12)
})

onUnmounted(() => {
  if (observer) observer.disconnect()
  if (mq && mq.removeEventListener) mq.removeEventListener('change', onMediaChange)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<style scoped>
.snaprow { position: relative; }
/* relative so the slides' offsetLeft is measured against the scroll content */
.snaprow__track { position: relative; }
.snaprow__dots { display: none; }

@media (max-width: 640px) {
  .snaprow__track {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    /* room for the cards' own drop shadows, which a clipped track would cut */
    padding: 2px 0 8px;
  }
  .snaprow__track::-webkit-scrollbar { display: none; }
  /* the slotted cards carry the parent's scope, not ours */
  .snaprow__track > :deep(*) {
    flex: 0 0 86%;
    scroll-snap-align: start;
    /* a sliver of the next card is the only affordance that says "swipe me" */
    margin: 0;
  }

  .snaprow__dots { display: flex; justify-content: center; gap: 2px; margin-top: 2px; }

  /* the slotted cards carry the parent's scope, so the state has to be pierced */
  .snaprow__track > :deep(.is-snap-active) {
    border-color: rgba(167,155,255,0.34);
    box-shadow: 0 22px 46px -28px rgba(0,0,0,0.95), 0 0 40px -22px var(--glow-violet);
  }
}

.snaprow__dot {
  /* 44×44 hit area around a 7px dot — the target the finger needs, not the one
     the eye sees */
  width: 44px; height: 44px; padding: 0; border: 0; background: none;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
}
.snaprow__dot > span {
  display: block; width: 7px; height: 7px; border-radius: 999px;
  background: var(--border-strong);
  transition: width var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out);
}
.snaprow__dot.is-on > span {
  width: 22px; background: var(--blue-400);
  box-shadow: 0 0 12px var(--glow-violet);
}
@media (prefers-reduced-motion: reduce) {
  .snaprow__dot > span { transition: none; }
}
</style>
