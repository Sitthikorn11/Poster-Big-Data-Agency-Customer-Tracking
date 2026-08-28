<template>
  <div ref="glowEl" class="cursor-glow" aria-hidden="true"></div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { isLightMotionDevice, isMotionOff } from '../motion'

// The element is always rendered — it stays fully transparent until something
// actually drives it, so there is nothing to see when the visitor has asked for
// reduced motion.
//
// A pointer drives it on the desktop. A phone has no pointer, so there the
// halo rides the *page* instead: its position is a function of how far down
// the document you are, which keeps the void lit and moving under a thumb.
const glowEl = ref(null)

let frame = 0
let onMove = null
let onScroll = null

function paint(x, y) {
  const el = glowEl.value
  if (!el) return
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`
  el.classList.add('is-on')
}

onMounted(() => {
  if (isMotionOff()) return

  if (isLightMotionDevice()) {
    glowEl.value.classList.add('cursor-glow--drift')
    onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const max = document.documentElement.scrollHeight - window.innerHeight
        const p = max > 0 ? window.scrollY / max : 0
        // two sines on coprime-ish periods, so the halo wanders across the page
        // instead of tracing the same straight line back and forth
        paint(
          (0.5 + 0.36 * Math.sin(p * Math.PI * 3.2)) * window.innerWidth,
          (0.44 + 0.30 * Math.sin(p * Math.PI * 5.1 + 1.2)) * window.innerHeight
        )
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return
  }

  onMove = (event) => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      paint(event.clientX, event.clientY)
    })
  }
  window.addEventListener('pointermove', onMove, { passive: true })
})

onUnmounted(() => {
  if (onMove) window.removeEventListener('pointermove', onMove)
  if (onScroll) {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  }
  if (frame) cancelAnimationFrame(frame)
})
</script>
