<template>
  <div ref="glowEl" class="cursor-glow" aria-hidden="true"></div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { isLightMotionDevice, isMotionOff } from '../motion'

// The element is always rendered — it stays fully transparent until a pointer
// actually moves, so there is nothing to see on touch devices or when the
// visitor has asked for reduced motion.
const glowEl = ref(null)

let frame = 0
let onMove = null

onMounted(() => {
  if (isMotionOff() || isLightMotionDevice()) return

  onMove = (event) => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const el = glowEl.value
      if (!el) return
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      el.classList.add('is-on')
    })
  }
  window.addEventListener('pointermove', onMove, { passive: true })
})

onUnmounted(() => {
  if (onMove) window.removeEventListener('pointermove', onMove)
  if (frame) cancelAnimationFrame(frame)
})
</script>
