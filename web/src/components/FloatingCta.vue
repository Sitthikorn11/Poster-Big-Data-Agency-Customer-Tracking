<template>
  <Transition name="fab">
    <a v-if="show" href="#architecture" class="fab">
      <span class="fab__icon"><TheIcon name="dashboard" :size="17" /></span>
      <span class="fab__label">ดูโครงงาน</span>
    </a>
  </Transition>
</template>

<script setup>
/**
 * Phone-only shortcut back to the main content, so the page's one real
 * call-to-action stays reachable after the hero has scrolled away. Hidden at
 * desktop widths, where the nav bar carries its own CTA.
 */
import { onMounted, onUnmounted, ref } from 'vue'
import TheIcon from './TheIcon.vue'

const show = ref(false)
let frame = 0

function measure() {
  // appear once the hero is mostly behind us — before that the hero's own
  // buttons are still on screen and this would just be a duplicate
  show.value = window.scrollY > window.innerHeight * 0.75
}

function onScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    measure()
  })
}

onMounted(() => {
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<style scoped>
.fab {
  position: fixed; z-index: 45;
  right: max(16px, env(safe-area-inset-right));
  bottom: calc(18px + env(safe-area-inset-bottom));
  display: inline-flex; align-items: center; gap: 9px;
  min-height: 48px; padding: 0 18px 0 14px;
  border-radius: 999px;
  font-size: 14px; font-weight: 700; color: #fff;
  background: linear-gradient(135deg, var(--blue-600), var(--blue-700));
  border: 1px solid rgba(167,155,255,0.45);
  box-shadow: 0 14px 34px -10px rgba(0,0,0,0.7), 0 0 26px -6px var(--glow-violet);
  -webkit-tap-highlight-color: transparent;
  transition: opacity var(--ease-dur) var(--ease-out),
              transform var(--ease-dur) var(--ease-out);
}
.fab:active { transform: scale(0.96); }
.fab__icon {
  width: 26px; height: 26px; border-radius: 8px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.16);
}
.fab__label { white-space: nowrap; }

/* the nav bar's own CTA takes over at the width where it appears */
@media (min-width: 980px) { .fab { display: none; } }

.fab-enter-active, .fab-leave-active {
  transition: opacity 260ms var(--ease-out), transform 260ms var(--ease-out);
}
.fab-enter-from, .fab-leave-to { opacity: 0; transform: translateY(14px) scale(0.9); }

@media (prefers-reduced-motion: reduce) {
  .fab-enter-active, .fab-leave-active { transition: opacity 120ms linear; }
  .fab-enter-from, .fab-leave-to { transform: none; }
}
</style>
