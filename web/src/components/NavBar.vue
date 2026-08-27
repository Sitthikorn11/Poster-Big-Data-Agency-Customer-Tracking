<template>
  <div class="nav" :class="{ 'nav--scrolled': scrolled }">
    <div class="nav-inner">
      <a href="#hero" class="nav-brand">
        <span class="nav-brand-mark" aria-hidden="true"><TheIcon name="dashboard" :size="17" /></span>
        <span class="nav-brand-text">ระบบติดตามการชำระเงินของลูกค้า<br />และการชำระเงินบริการต่างๆ ของบริษัท</span>
      </a>
      <nav class="nav-links">
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          :class="{ 'is-active': activeId === link.href.slice(1) }"
        >{{ link.label }}</a>
      </nav>
      <a href="#architecture" class="nav-cta">ดูรายละเอียดโครงงาน<TheIcon name="arrow-right" :size="14" /></a>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import TheIcon from './TheIcon.vue'

const links = [
  { href: '#background', label: 'ที่มา' },
  { href: '#objectives', label: 'วัตถุประสงค์' },
  { href: '#architecture', label: 'โครงสร้างระบบ' },
  { href: '#benefits', label: 'ประโยชน์' },
  { href: '#usage', label: 'การใช้งาน' },
  { href: '#team', label: 'ผู้จัดทำ' }
]

const scrolled = ref(false)
const activeId = ref('')

let frame = 0
let sections = []

function measure() {
  const y = window.scrollY
  scrolled.value = y > 24

  // the active link is the last section whose top has passed just under the bar.
  // Measured from the live rect rather than offsetTop so late-loading webfonts
  // and images can't leave us with a stale layout.
  let current = ''
  for (const section of sections) {
    if (section && section.getBoundingClientRect().top <= 140) current = section.id
  }
  activeId.value = current
}

function onScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    measure()
  })
}

onMounted(() => {
  sections = links.map((link) => document.getElementById(link.href.slice(1)))
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  window.addEventListener('load', onScroll)
  if (document.fonts) document.fonts.ready.then(onScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  window.removeEventListener('load', onScroll)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<style scoped>
.nav-brand-mark {
  width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--blue-500), var(--blue-700));
  color: #fff; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 18px -8px var(--glow-violet);
}

.nav-cta {
  display: none; align-items: center; gap: 7px; flex-shrink: 0;
  font-size: 13.5px; font-weight: 700; color: var(--text-onDark-strong);
  border: 1px solid rgba(167,155,255,0.35); border-radius: 999px;
  padding: 8px 16px;
  transition: border-color var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out),
              box-shadow var(--ease-dur) var(--ease-out),
              transform var(--ease-dur) var(--ease-out);
}
.nav-cta:hover {
  color: #fff; border-color: rgba(167,155,255,0.8);
  background: rgba(124,108,255,0.16);
  box-shadow: 0 0 22px -4px var(--glow-violet);
  transform: translateY(-1px);
}
.nav-cta .icon { transition: transform var(--ease-dur) var(--ease-out); }
.nav-cta:hover .icon { transform: translateX(3px); }
@media (min-width: 980px) { .nav-cta { display: inline-flex; } }
</style>
