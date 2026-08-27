<template>
  <section ref="sectionEl" class="stats-section">
    <div class="stats-glow"></div>
    <div class="wrap" style="position:relative;">
      <div class="grid g4 grid--pair-sm stats-grid">
        <div v-for="(s, i) in stats" :key="s.label" v-reveal="i" class="stat-item">
          <div class="stat-value tabular">{{ displayValues[i] }}+</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { countUp, onEnterView } from '../../motion'

const stats = [
  { value: 6, label: 'โมดูลหลักของระบบ' },
  { value: 5, label: 'เทคโนโลยีหลักที่ใช้พัฒนา' },
  { value: 6, label: 'ขั้นตอนการใช้งานระบบ' },
  { value: 2, label: 'ช่องทางแจ้งเตือนอัตโนมัติ' }
]

const displayValues = reactive(stats.map(() => 0))
const sectionEl = ref(null)
let observer

onMounted(() => {
  observer = onEnterView(sectionEl.value, () => {
    stats.forEach((s, i) => {
      countUp(s.value, (v) => { displayValues[i] = v }, 900 + i * 120)
    })
  }, 0.4)
})

onUnmounted(() => { if (observer) observer.disconnect() })
</script>

<style scoped>
/* the top seam comes from the shared `.stats-section::before` rule in style.css */
.stats-section { position: relative; padding: 76px 0; overflow: hidden; }
.stats-glow {
  position: absolute; left: 50%; top: 50%; width: 620px; height: 260px;
  background: var(--glow-violet); filter: blur(110px); opacity: 0.5;
  transform: translate(-50%, -50%); pointer-events: none;
}
.stats-grid { text-align: center; gap: 32px; }
@media (max-width: 640px) {
  .stats-section { padding: 54px 0; }
  .stats-glow { width: 340px; height: 200px; filter: blur(80px); }
  /* four short figures read better as a 2×2 block than as a four-row column */
  .stats-grid { gap: 30px 16px; }
  .stat-label { font-size: 13px; line-height: 1.5; }
}
.stat-value {
  font-size: clamp(32px, 4vw, 44px); font-weight: 800; color: var(--blue-400);
  margin-bottom: 8px; letter-spacing: -0.01em;
  text-shadow: 0 0 30px var(--glow-violet);
}
.stat-label { font-size: 14px; color: var(--text-onDark-soft); }
</style>
