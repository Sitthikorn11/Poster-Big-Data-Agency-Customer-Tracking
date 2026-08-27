<template>
  <div ref="rootEl" class="flow" :class="{ 'is-drawn': drawn }">
    <div v-for="lane in lanes" :key="lane.key" class="flow-lane" :class="`flow-lane--${lane.tone}`">
      <div class="flow-lane__head">
        <span class="flow-lane__badge">{{ lane.badge }}</span>
        <span class="flow-lane__title">{{ lane.title }}</span>
      </div>

      <div class="flow-track">
        <template v-for="(node, i) in lane.nodes" :key="node.label">
          <div class="flow-node" :style="{ '--d': i }">
            <span class="flow-node__tile"><TheIcon :name="node.icon" :size="19" /></span>
            <span class="flow-node__label">{{ node.label }}</span>
          </div>
          <div v-if="i < lane.nodes.length - 1" class="flow-link" :style="{ '--d': i }">
            <span class="flow-link__rail"></span>
            <span class="flow-link__pulse"></span>
          </div>
        </template>
      </div>
    </div>

    <div class="flow-merge" aria-hidden="true">
      <span class="flow-merge__rail"></span>
      <span class="flow-merge__pulse"></span>
    </div>

    <div class="flow-sink">
      <span class="flow-sink__tile"><TheIcon name="bell" :size="20" /></span>
      <div class="flow-sink__body">
        <div class="flow-sink__title">แจ้งเตือนอัตโนมัติ + Dashboard</div>
        <div class="flow-sink__desc">
          ทั้งสองฝั่งส่งข้อมูลเข้าสู่ศูนย์กลางเดียวกัน — แจ้งเตือนผ่านอีเมลและ Slack
          พร้อมสรุปยอดค้างชำระและรายการใกล้/เกินกำหนด ตรวจสอบย้อนหลังได้ด้วย Audit Trail
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import TheIcon from './TheIcon.vue'
import { isMotionOff, onEnterView } from '../motion'

const lanes = [
  {
    key: 'in',
    tone: 'credit',
    badge: 'ฝั่งรายรับ',
    title: 'เรียกเก็บเงินจากลูกค้า',
    nodes: [
      { icon: 'users', label: 'ลูกค้า & Application' },
      { icon: 'clock', label: 'บริการ + รอบเรียกเก็บเงิน' },
      { icon: 'invoice', label: 'ใบแจ้งหนี้' },
      { icon: 'receipt', label: 'ใบเสร็จรับเงิน' }
    ]
  },
  {
    key: 'out',
    tone: 'debit',
    badge: 'ฝั่งรายจ่าย',
    title: 'ชำระค่าบริการภายนอก',
    nodes: [
      { icon: 'server', label: 'ผู้ให้บริการภายนอก' },
      { icon: 'key', label: 'บัญชีบริการ' },
      { icon: 'billing', label: 'ค่าใช้จ่าย + รอบชำระ' },
      { icon: 'paperclip', label: 'หลักฐานการชำระเงิน' }
    ]
  }
]

const rootEl = ref(null)
const drawn = ref(false)
let observer

onMounted(() => {
  if (isMotionOff()) {
    drawn.value = true
    return
  }
  observer = onEnterView(rootEl.value, () => { drawn.value = true }, 0.2)
})

onUnmounted(() => { if (observer) observer.disconnect() })
</script>

<style scoped>
.flow {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 30px 28px 32px;
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}
@media (max-width: 900px) { .flow { backdrop-filter: none; -webkit-backdrop-filter: none; } }
@media (max-width: 640px) { .flow { padding: 22px 14px 24px; } }

/* ------------------------------------------------------------------ lanes */

.flow-lane + .flow-lane { margin-top: 30px; padding-top: 28px; border-top: 1px dashed var(--border); }

.flow-lane__head { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
.flow-lane__badge {
  font-size: 11.5px; font-weight: 700; letter-spacing: 0.05em;
  border-radius: 999px; padding: 4px 12px; border: 1px solid currentColor;
}
.flow-lane--credit .flow-lane__badge { color: var(--credit-400); }
.flow-lane--debit  .flow-lane__badge { color: var(--debit-400); }
.flow-lane__title { font-size: 14.5px; font-weight: 700; color: var(--ink); }

.flow-track { display: flex; align-items: stretch; }

/* ------------------------------------------------------------------ nodes */

.flow-node {
  flex: 1 1 0; min-width: 0;
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  text-align: center; padding: 16px 10px;
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--border);
  border-radius: 14px;
  opacity: 0; transform: translateY(10px);
  transition: opacity 520ms var(--ease-out), transform 520ms var(--ease-out),
              border-color var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out);
  transition-delay: calc(var(--d) * 140ms);
}
.is-drawn .flow-node { opacity: 1; transform: none; }
@media (hover: hover) {
  .flow-node:hover { border-color: var(--border-strong); background: rgba(255,255,255,0.06); }
}

.flow-node__tile {
  width: 40px; height: 40px; border-radius: 11px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}
.flow-lane--credit .flow-node__tile { background: rgba(74,222,128,0.14); color: var(--credit-400); }
.flow-lane--debit  .flow-node__tile { background: rgba(248,113,113,0.14); color: var(--debit-400); }

.flow-node__label { font-size: 12.5px; font-weight: 600; color: var(--ink-soft); line-height: 1.5; }

/* ------------------------------------------------------- animated connector */

.flow-link {
  flex: 0 0 clamp(28px, 5vw, 64px);
  position: relative;
  align-self: center;
  height: 2px;
}
.flow-link__rail {
  position: absolute; inset: 0; border-radius: 2px;
  transform: scaleX(0); transform-origin: left center;
  transition: transform 560ms var(--ease-out);
  transition-delay: calc(160ms + var(--d) * 140ms);
}
.is-drawn .flow-link__rail { transform: scaleX(1); }
.flow-lane--credit .flow-link__rail { background: linear-gradient(90deg, rgba(74,222,128,0.15), rgba(74,222,128,0.75)); }
.flow-lane--debit  .flow-link__rail { background: linear-gradient(90deg, rgba(248,113,113,0.15), rgba(248,113,113,0.75)); }

/* the travelling spark — only runs once its rail has finished drawing */
.flow-link__pulse {
  position: absolute; top: 50%; left: 0; width: 6px; height: 6px;
  margin-top: -3px; border-radius: 999px; opacity: 0;
}
.flow-lane--credit .flow-link__pulse { background: #86EFAC; box-shadow: 0 0 10px 2px rgba(74,222,128,0.85); }
.flow-lane--debit  .flow-link__pulse { background: #FCA5A5; box-shadow: 0 0 10px 2px rgba(248,113,113,0.85); }
.is-drawn .flow-link__pulse {
  animation: sparkRun 2.6s ease-in-out infinite;
  animation-delay: calc(700ms + var(--d) * 260ms);
}
@keyframes sparkRun {
  0%        { left: 0;    opacity: 0; }
  15%       { opacity: 1; }
  85%       { opacity: 1; }
  100%      { left: 100%; opacity: 0; }
}

/* -------------------------------------------------------------- convergence */

.flow-merge { position: relative; width: 2px; height: 46px; margin: 26px auto 0; }
.flow-merge__rail {
  position: absolute; inset: 0; border-radius: 2px;
  background: linear-gradient(180deg, rgba(167,155,255,0.12), rgba(167,155,255,0.8));
  transform: scaleY(0); transform-origin: top center;
  transition: transform 620ms var(--ease-out) 700ms;
}
.is-drawn .flow-merge__rail { transform: scaleY(1); }
.flow-merge__pulse {
  position: absolute; left: 50%; top: 0; width: 6px; height: 6px; margin-left: -3px;
  border-radius: 999px; background: var(--blue-200); opacity: 0;
  box-shadow: 0 0 10px 2px var(--glow-violet);
}
.is-drawn .flow-merge__pulse { animation: sparkFall 2.6s ease-in-out infinite 1.3s; }
@keyframes sparkFall {
  0%   { top: 0;    opacity: 0; }
  20%  { opacity: 1; }
  85%  { opacity: 1; }
  100% { top: 100%; opacity: 0; }
}

.flow-sink {
  display: flex; align-items: center; gap: 16px;
  margin-top: 12px; padding: 20px 22px; border-radius: 16px;
  background: linear-gradient(120deg, rgba(124,108,255,0.16), rgba(34,211,238,0.10));
  border: 1px solid rgba(167,155,255,0.30);
  box-shadow: 0 0 60px -22px var(--glow-violet);
  opacity: 0; transform: translateY(12px);
  transition: opacity 560ms var(--ease-out) 1.05s, transform 560ms var(--ease-out) 1.05s;
}
.is-drawn .flow-sink { opacity: 1; transform: none; }
.flow-sink__tile {
  width: 46px; height: 46px; border-radius: 12px; flex-shrink: 0;
  background: rgba(124,108,255,0.22); color: var(--blue-200);
  display: flex; align-items: center; justify-content: center;
}
.flow-sink__title { font-size: 15.5px; font-weight: 700; color: var(--text-onDark-strong); margin-bottom: 4px; }
.flow-sink__desc { font-size: 13.5px; color: var(--text-onDark-soft); line-height: 1.7; }

/* ------------------------------------------------------------ narrow layout */

@media (max-width: 780px) {
  .flow-track { flex-direction: column; align-items: stretch; }
  .flow-node { flex-direction: row; text-align: left; gap: 14px; padding: 14px 16px; }
  .flow-link { flex: 0 0 26px; width: 2px; height: 26px; margin-left: 36px; align-self: flex-start; }
  .flow-link__rail { transform: scaleY(0); transform-origin: top center; }
  .is-drawn .flow-link__rail { transform: scaleY(1); }
  .flow-lane--credit .flow-link__rail { background: linear-gradient(180deg, rgba(74,222,128,0.15), rgba(74,222,128,0.75)); }
  .flow-lane--debit  .flow-link__rail { background: linear-gradient(180deg, rgba(248,113,113,0.15), rgba(248,113,113,0.75)); }
  .flow-link__pulse { left: -2px; margin-top: 0; }
  .is-drawn .flow-link__pulse { animation-name: sparkFall; }
  .flow-sink { flex-wrap: wrap; }
}

@media (max-width: 640px) {
  .flow-lane + .flow-lane { margin-top: 24px; padding-top: 22px; }
  .flow-lane__head { gap: 8px; margin-bottom: 14px; }
  .flow-lane__title { font-size: 13.5px; }
  .flow-node { padding: 12px 14px; gap: 12px; }
  .flow-node__tile { width: 36px; height: 36px; }
  .flow-node__label { font-size: 12px; }
  /* keep the rail on the tile's centre line after the tile shrinks */
  .flow-link { margin-left: 33px; }
  .flow-sink { gap: 12px; padding: 16px; }
  .flow-sink__title { font-size: 14.5px; }
  .flow-sink__desc { font-size: 12.5px; }
}

@media (prefers-reduced-motion: reduce) {
  .flow-node, .flow-sink { opacity: 1; transform: none; transition: none; }
  .flow-link__rail, .flow-merge__rail { transform: none; transition: none; }
  .flow-link__pulse, .flow-merge__pulse { display: none; }
}
</style>
