<template>
  <section id="architecture" class="section section--light">
    <div class="wrap">
      <div v-reveal class="eyebrow eyebrow--light"><span class="eyebrow__num">§03</span>โครงสร้างระบบ</div>
      <h2 v-reveal="1" class="section-title">เทคโนโลยีและฟังก์ชันหลักของระบบ</h2>
      <p v-reveal="2" class="kicker" style="font-size:16px;margin-bottom:44px;">พัฒนาด้วยสถาปัตยกรรมที่ทันสมัย รองรับการขยายระบบและการใช้งานจริงในองค์กร</p>

      <div v-reveal class="subhead">เทคโนโลยีที่ใช้พัฒนา</div>
      <SnapRow class="tech-grid" track-class="grid g5" label="เทคโนโลยีที่ใช้พัฒนา">
        <div v-for="(t, i) in techStack" :key="t.role" v-reveal="i" v-tilt class="card tech-card">
          <span class="icon-tile tile-logo tech-card__tile"><TechLogo :name="t.logo" :size="30" /></span>
          <div class="tech-card__role">{{ t.role }}</div>
          <div class="tech-card__name">{{ t.name }}</div>
        </div>
      </SnapRow>

      <div v-reveal class="subhead">โมดูลหลักของระบบ</div>
      <SnapRow class="feature-featured" track-class="grid g2" label="โมดูลหลักฝั่งรายรับและรายจ่าย">
        <div v-for="(f, i) in featuredModules" :key="f.title" v-reveal="i" v-tilt class="card feature-card" :class="`feature-card--${f.tone}`">
          <span :class="`icon-tile tile-${f.tone}`" style="width:54px;height:54px;"><TheIcon :name="f.icon" :size="24" /></span>
          <div class="h3t feature-card__title">{{ f.title }}</div>
          <div class="p-sub">{{ f.desc }}</div>
        </div>
      </SnapRow>
      <div class="grid g4 grid--pair-sm feature-compact">
        <div v-for="(f, i) in compactModules" :key="f.title" v-reveal="i" class="feature-compact-item">
          <span :class="`icon-tile tile-inline tile-${f.tone}`"><TheIcon :name="f.icon" :size="17" /></span>
          <div class="feature-compact-item__title">{{ f.title }}</div>
        </div>
      </div>

      <div v-reveal class="subhead">ลำดับการทำงานของระบบ</div>
      <FlowDiagram class="flow-block" />

      <div v-reveal class="subhead">แผนผังโครงสร้างระบบ</div>
      <div class="grid g2 diagram-grid">
        <figure v-for="(d, i) in diagrams" :key="d.src" v-reveal="i" class="card diagram-card">
          <button type="button" class="diagram-open" @click="open(d, $event)">
            <img :src="d.src" :alt="d.caption" :width="d.w" :height="d.h" loading="lazy" decoding="async" />
            <span class="diagram-hint"><TheIcon name="expand" :size="14" />แตะเพื่อดูเต็มจอ</span>
          </button>
          <figcaption class="diagram-caption">{{ d.caption }}</figcaption>
        </figure>
      </div>
    </div>

    <!-- full-screen viewer: the diagrams carry small labels that are unreadable
         at phone width, so tapping one opens it large and pannable -->
    <Teleport to="body">
      <div
        v-if="active"
        ref="lightboxEl"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="active.caption"
        @click.self="close"
      >
        <button ref="closeEl" type="button" class="lightbox__close" aria-label="ปิด" @click="close">
          <TheIcon name="close" :size="18" />
        </button>
        <div class="lightbox__stage" :class="{ 'is-zoomed': zoomed }" @click.self="close">
          <!-- The zoom toggle is the image itself. `role="button"` + `tabindex`
               rather than a real `<button>` wrapper: the fit-to-screen sizing
               here is `max-width/max-height: 100%` resolved against the stage,
               and an intermediate element with `height: auto` would give those
               percentages nothing to resolve against, breaking the fit for tall
               diagrams. The caption below repeats the alt text as visible copy,
               so the accessible name here can describe the action instead. -->
          <img
            :src="active.src"
            :alt="active.caption"
            :width="active.w"
            :height="active.h"
            class="lightbox__img"
            role="button"
            tabindex="0"
            :aria-pressed="zoomed ? 'true' : 'false'"
            :aria-label="zoomed ? 'ย่อรูปกลับให้พอดีหน้าจอ' : 'ขยายรูปเพื่ออ่านรายละเอียด'"
            @click="zoomed = !zoomed"
            @keydown.enter.prevent="zoomed = !zoomed"
            @keydown.space.prevent="zoomed = !zoomed"
          />
        </div>
        <div class="lightbox__caption">
          {{ active.caption }}
          <span class="lightbox__tip">{{ zoomed ? 'แตะรูปเพื่อย่อกลับ' : 'แตะรูปเพื่อขยาย · เลื่อนดูรายละเอียดได้' }}</span>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup>
import { nextTick, onUnmounted, ref, watch } from 'vue'
import TheIcon from '../TheIcon.vue'
import TechLogo from '../TechLogo.vue'
import FlowDiagram from '../FlowDiagram.vue'
import SnapRow from '../SnapRow.vue'
import { createFocusTrap } from '../../a11y'

const techStack = [
  { role: 'Frontend', name: 'Vue.js 3', logo: 'vue' },
  { role: 'Backend', name: 'Laravel (PHP)', logo: 'laravel' },
  { role: 'Database', name: 'PostgreSQL', logo: 'postgresql' },
  { role: 'Deployment', name: 'Docker & Docker Compose', logo: 'docker' },
  { role: 'Authentication', name: 'Google OAuth / Workspace', logo: 'google' }
]

const featuredModules = [
  { icon: 'inflow', tone: 'credit', title: 'การเรียกเก็บเงินจากลูกค้า', desc: 'Billing, รอบเรียกเก็บเงิน, ใบแจ้งหนี้ และใบเสร็จรับเงิน — ฝั่ง "รายรับ" ของระบบ' },
  { icon: 'outflow', tone: 'debit', title: 'ค่าใช้จ่ายของบริษัท', desc: 'Platform/ผู้ให้บริการภายนอก บัญชีบริการ รอบชำระเงิน และหลักฐานการชำระเงิน — ฝั่ง "รายจ่าย" ของระบบ' }
]

const compactModules = [
  { icon: 'shield', tone: 'blue', title: 'ผู้ใช้งานและสิทธิ์การเข้าถึง' },
  { icon: 'users', tone: 'blue', title: 'ข้อมูลลูกค้าและ Application' },
  { icon: 'bell', tone: 'blue', title: 'แจ้งเตือนอัตโนมัติ' },
  { icon: 'dashboard', tone: 'blue', title: 'Dashboard & Audit Trail' }
]

/* `w`/`h` are the files' true pixel sizes, bound as the `width`/`height`
   attributes below so the browser can reserve the right box before a lazy image
   arrives — without them the grid reflows as each diagram lands. The CSS keeps
   `height: auto`, so the attributes only supply the aspect ratio. */
const diagrams = [
  { src: '/images/payment-system-structure.webp', w: 1448, h: 1086, caption: 'การเชื่อมโยงโครงสร้างของระบบติดตามการชำระเงินของลูกค้าและการชำระเงินบริการต่าง ๆ ของบริษัท' },
  { src: '/images/billing-payment-data-flow.webp', w: 1536, h: 1024, caption: 'แผนผังโครงสร้างข้อมูลฝั่งรายรับและรายจ่ายของระบบ' }
]

/* ------------------------------------------------------------- full-screen viewer */

const active = ref(null)
const zoomed = ref(false)
const lightboxEl = ref(null)
const closeEl = ref(null)
/* the button that opened the viewer, so Esc hands focus back to the diagram the
   visitor was on rather than dropping them at the top of the page */
let opener = null

const focusTrap = createFocusTrap(() => lightboxEl.value)

function open(diagram, event) {
  opener = event && event.currentTarget
  active.value = diagram
  zoomed.value = false
}
function close() {
  active.value = null
}
function onKey(event) {
  if (event.key === 'Escape') close()
}

// hold the page still behind the overlay, and let Esc out of it
watch(active, (open_) => {
  document.body.style.overflow = open_ ? 'hidden' : ''
  if (open_) {
    window.addEventListener('keydown', onKey)
    // the overlay is `v-if`'d inside a Teleport — its nodes land next tick
    nextTick(() => focusTrap.activate(closeEl.value))
  } else {
    window.removeEventListener('keydown', onKey)
    focusTrap.release({ to: opener })
    opener = null
  }
})

onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
  focusTrap.release({ restoreFocus: false })
})
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--ink); margin-bottom: 14px; max-width: 680px; }
.subhead {
  font-size: 13px; font-weight: 700; color: var(--blue-600);
  text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 16px;
}
.tech-grid { margin-bottom: 60px; }

.tech-card { text-align: center; padding: 22px 14px; }
.tech-card__tile { width: 56px; height: 56px; margin: 0 auto 14px; }
.tech-card__role {
  font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--ink-mute);
  text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px;
}
.tech-card__name { font-size: 14.5px; font-weight: 700; }

.feature-featured { margin-bottom: 16px; }
.feature-card { position: relative; padding-left: 34px; overflow: hidden; }
.feature-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
.feature-card--credit::before { background: var(--credit-500); }
.feature-card--debit::before { background: var(--debit-500); }
.feature-card__title { font-size: 18.5px; }

.feature-compact { margin-bottom: 68px; }
.feature-compact-item {
  display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  transition: border-color var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out),
              transform var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .feature-compact-item:hover {
    border-color: var(--border-strong); background: var(--surface-alt);
    transform: translateY(-3px);
  }
}
.feature-compact-item__title { font-size: 14px; font-weight: 600; color: var(--ink); }

.flow-block { margin-bottom: 68px; }

.diagram-grid { margin-top: 0; }
.diagram-card { padding: 14px; display: flex; flex-direction: column; gap: 12px; margin: 0; }
.diagram-open {
  position: relative; display: block; width: 100%; padding: 0; border: 0; margin: 0;
  background: none; cursor: zoom-in; border-radius: 12px; overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}
.diagram-card img {
  width: 100%; height: auto; display: block; border-radius: 12px;
  border: 1px solid var(--border); background: #fff;
}
.diagram-hint {
  position: absolute; right: 10px; bottom: 10px;
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 12px; font-weight: 700; color: #fff;
  background: rgba(8,9,13,0.72); border: 1px solid rgba(255,255,255,0.22);
  border-radius: 999px; padding: 6px 12px;
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
}
.diagram-caption { font-size: 13.5px; color: var(--ink-mute); text-align: center; padding: 0 6px; }

@media (max-width: 640px) {
  .tech-grid { margin-bottom: 44px; }
  .tech-card { padding: 18px 10px; }
  .tech-card__tile { width: 46px; height: 46px; margin-bottom: 10px; }
  .tech-card__name { font-size: 13.5px; }
  /* the tech row becomes a swipe carousel here (see SnapRow). Every card is the
     same height in a flex row, so centre the contents rather than letting the
     one-line names float at the top of a box sized by the longest one. */
  .tech-card { display: flex; flex-direction: column; justify-content: center; min-height: 150px; }
  .feature-compact { margin-bottom: 48px; }
  .feature-compact-item { padding: 12px; flex-direction: column; align-items: flex-start; gap: 8px; }
  .feature-compact-item__title { font-size: 13px; line-height: 1.45; }
  .feature-card { padding-left: 26px; }
  .feature-card__title { font-size: 17px; }
  .flow-block { margin-bottom: 48px; }
}

/* ------------------------------------------------------------- full-screen viewer */

.lightbox {
  position: fixed; inset: 0; z-index: 100;
  display: flex; flex-direction: column;
  background: rgba(4,5,9,0.94);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  animation: lightboxIn 200ms var(--ease-out);
}
@keyframes lightboxIn { from { opacity: 0; } to { opacity: 1; } }

.lightbox__stage {
  flex: 1; min-height: 0; overflow: auto;
  display: flex; align-items: center; justify-content: center;
  padding: 56px 12px 12px;
  /* let the OS pinch-zoom the diagram on top of our own tap-to-zoom */
  touch-action: pinch-zoom pan-x pan-y;
  -webkit-overflow-scrolling: touch;
}
.lightbox__img {
  max-width: 100%; max-height: 100%; object-fit: contain;
  border-radius: 8px; background: #fff; cursor: zoom-in;
}
/* zoomed state: the image grows past the viewport and the stage becomes the
   pan surface, which is how the small labels become readable on a phone */
.lightbox__stage.is-zoomed { align-items: flex-start; justify-content: flex-start; }
.lightbox__stage.is-zoomed .lightbox__img {
  max-width: none; max-height: none;
  width: 280%; height: auto; cursor: zoom-out;
}

.lightbox__close {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  width: 40px; height: 40px; border-radius: 999px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.10); border: 1px solid rgba(255,255,255,0.24);
  color: #fff; cursor: pointer;
}
.lightbox__caption {
  flex-shrink: 0; padding: 12px 18px calc(14px + env(safe-area-inset-bottom));
  font-size: 13px; line-height: 1.6; color: var(--text-onDark-soft); text-align: center;
  border-top: 1px solid rgba(255,255,255,0.10);
}
.lightbox__tip { display: block; font-size: 12px; color: var(--blue-400); margin-top: 4px; }

@media (prefers-reduced-motion: reduce) { .lightbox { animation: none; } }
</style>
