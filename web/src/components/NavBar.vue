<template>
  <div ref="navEl" class="nav" :class="{ 'nav--scrolled': scrolled }">
    <div class="nav-inner">
      <nav ref="linksEl" class="nav-links">
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          :class="{ 'is-active': activeId === link.href.slice(1) }"
        >{{ link.label }}</a>
      </nav>

      <a href="#architecture" class="nav-cta">ดูรายละเอียดโครงงาน<TheIcon name="arrow-right" :size="14" /></a>

      <!-- The name stays "เมนู" in both states: `aria-expanded` is what carries
           open vs closed, and a label that also said "เปิด" would have a screen
           reader announce "เปิดเมนู, ขยายแล้ว" — the state twice, once wrong. -->
      <button
        ref="burgerEl"
        type="button"
        class="nav-burger"
        aria-controls="nav-menu"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        aria-label="เมนู"
        @click="openMenu"
      ><TheIcon name="menu" :size="20" /></button>
    </div>
    <span ref="progressEl" class="nav-progress" aria-hidden="true"></span>
  </div>

  <!-- Teleported so the sticky bar's own stacking context and backdrop-filter
       can't trap the overlay behind the page. -->
  <Teleport to="body">
    <Transition name="navmenu">
      <div
        v-if="menuOpen"
        id="nav-menu"
        ref="menuEl"
        class="navmenu"
        role="dialog"
        aria-modal="true"
        aria-label="เมนูหลัก"
        @click.self="closeMenu()"
      >
        <div class="navmenu__bar">
          <span class="navmenu__title">เมนู</span>
          <button
            ref="closeEl"
            type="button"
            class="navmenu__close"
            aria-label="ปิดเมนู"
            @click="closeMenu()"
          ><TheIcon name="close" :size="20" /></button>
        </div>

        <nav class="navmenu__links">
          <a
            v-for="(link, i) in links"
            :key="link.href"
            :href="link.href"
            :style="{ '--i': i }"
            :class="{ 'is-active': activeId === link.href.slice(1) }"
            @click="closeMenu({ restoreFocus: false })"
          >
            <span>{{ link.label }}</span>
            <TheIcon name="arrow-right" :size="16" />
          </a>
        </nav>

        <a
          href="#architecture"
          class="btn btn-primary navmenu__cta"
          @click="closeMenu({ restoreFocus: false })"
        >
          ดูรายละเอียดโครงงาน<TheIcon name="arrow-right" :size="16" />
        </a>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import TheIcon from './TheIcon.vue'
import { createFocusTrap } from '../a11y'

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
const menuOpen = ref(false)
const navEl = ref(null)
const linksEl = ref(null)
const closeEl = ref(null)
const burgerEl = ref(null)
const menuEl = ref(null)
const progressEl = ref(null)

const focusTrap = createFocusTrap(() => menuEl.value)

let frame = 0
let sections = []

/* The bar wraps onto two rows on narrow screens, so its height isn't a constant.
   Publishing the measured height lets `scroll-margin-top` keep anchor jumps
   clear of it at every width. */
function syncNavHeight() {
  if (!navEl.value) return
  document.documentElement.style.setProperty('--nav-h', `${Math.round(navEl.value.offsetHeight)}px`)
}

/* Between 640px and the desktop breakpoint the link row still scrolls sideways,
   so the active link can sit off screen. Nudge it into the middle — with
   scrollLeft rather than scrollIntoView, which would also pull the page around. */
function centerActiveLink() {
  const box = linksEl.value
  if (!box || box.scrollWidth <= box.clientWidth + 4) return
  const link = box.querySelector('.is-active')
  if (!link) return
  const target = link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2
  box.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
}

function measure() {
  const y = window.scrollY
  scrolled.value = y > 24
  syncNavHeight()

  // how far through the document we are, written straight to a transform so the
  // bar costs one composited frame rather than a layout-triggering width change
  if (progressEl.value) {
    const max = document.documentElement.scrollHeight - window.innerHeight
    progressEl.value.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
  }

  // the active link is the last section whose top has passed just under the bar.
  // Measured from the live rect rather than offsetTop so late-loading webfonts
  // and images can't leave us with a stale layout.
  let current = ''
  const line = (navEl.value ? navEl.value.offsetHeight : 72) + 68
  for (const section of sections) {
    if (section && section.getBoundingClientRect().top <= line) current = section.id
  }
  if (current !== activeId.value) {
    activeId.value = current
    nextTick(centerActiveLink)
  }
}

function onScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    measure()
  })
}

/* ------------------------------------------------------------------ menu */

function onKey(event) {
  if (event.key === 'Escape') closeMenu()
}

function openMenu() {
  menuOpen.value = true
  // the body lock is applied imperatively so it lands in the same frame as the
  // click, before the overlay's enter transition starts
  document.body.classList.add('is-menu-open')
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey)
  // the overlay is `v-if`'d, so its nodes only exist on the next tick — the trap
  // has nothing to hold on to before then
  nextTick(() => focusTrap.activate(closeEl.value))
}

/**
 * `restoreFocus: false` is passed by the links: they close the menu *and*
 * navigate, and pulling focus back to the burger afterwards would undo the jump
 * the visitor just made. Dismissing (Esc, the close button, the backdrop) keeps
 * the default and hands focus back to the burger that opened it.
 */
function closeMenu({ restoreFocus = true } = {}) {
  if (!menuOpen.value) return
  menuOpen.value = false
  // released synchronously so the anchor link's own smooth scroll — which the
  // browser runs after this handler — isn't blocked by `overflow: hidden`
  document.body.classList.remove('is-menu-open')
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
  focusTrap.release({ restoreFocus, to: burgerEl.value })
}

/* rotating to landscape or resizing up to the desktop layout leaves the overlay
   covering a bar that no longer has a burger to close it. Nothing to restore
   focus to either — the burger is `display: none` at that width. */
function onResize() {
  if (menuOpen.value && window.innerWidth >= 980) closeMenu({ restoreFocus: false })
  onScroll()
}

onMounted(() => {
  sections = links.map((link) => document.getElementById(link.href.slice(1)))
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('load', onScroll)
  if (document.fonts) document.fonts.ready.then(onScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('load', onScroll)
  window.removeEventListener('keydown', onKey)
  // drops the trap's own keydown listener too; nothing to hand focus back to
  // once this component is gone
  focusTrap.release({ restoreFocus: false })
  document.body.classList.remove('is-menu-open')
  document.body.style.overflow = ''
  if (frame) cancelAnimationFrame(frame)
})
</script>

<style scoped>
/* reading progress, pinned to the bar's own bottom edge */
.nav-progress {
  position: absolute; left: 0; right: 0; bottom: -1px; height: 2px;
  transform: scaleX(0); transform-origin: 0 50%;
  background: linear-gradient(90deg, var(--blue-600) 0%, #22D3EE 62%, var(--blue-200) 100%);
  box-shadow: 0 0 10px var(--glow-violet);
  pointer-events: none;
  will-change: transform;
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
.nav-cta .icon { transition: transform var(--ease-dur) var(--ease-out); }
/* The bar's CTA only exists at 980px and up, but "wide" is not "has a cursor" —
   a tablet in landscape clears that breakpoint with nothing but a finger, and an
   unguarded hover would stick on it until the next tap elsewhere. */
@media (hover: hover) {
  .nav-cta:hover {
    color: #fff; border-color: rgba(167,155,255,0.8);
    background: rgba(124,108,255,0.16);
    box-shadow: 0 0 22px -4px var(--glow-violet);
    transform: translateY(-1px);
  }
  .nav-cta:hover .icon { transform: translateX(3px); }
}
@media (min-width: 980px) { .nav-cta { display: inline-flex; } }

/* ----------------------------------------------------------------- burger */

/* the only thing in the bar below the breakpoint, so it pushes itself to the
   trailing edge instead of relying on a sibling's `margin-right: auto` */
.nav-burger {
  width: 44px; height: 44px; flex-shrink: 0; margin-left: auto; margin-right: -8px;
  display: flex; align-items: center; justify-content: center;
  background: none; border: 0; padding: 0; cursor: pointer;
  color: var(--text-onDark-strong);
  -webkit-tap-highlight-color: transparent;
  transition: color var(--ease-dur) var(--ease-out);
}
.nav-burger:active { color: var(--blue-400); }

/* Above the breakpoint the inline link row is the navigation, so the mobile
   affordance steps aside entirely. */
@media (min-width: 980px) {
  .nav-burger { display: none; }
}

/* --------------------------------------------------------------- overlay */

.navmenu {
  position: fixed; inset: 0; z-index: 60;
  display: flex; flex-direction: column;
  background: linear-gradient(150deg, rgba(8,9,13,0.95) 0%, rgba(40,31,92,0.93) 100%);
  backdrop-filter: blur(22px) saturate(140%);
  -webkit-backdrop-filter: blur(22px) saturate(140%);
  /* every edge clears the notch, the home indicator and a landscape cutout */
  padding:
    calc(10px + env(safe-area-inset-top))
    calc(16px + env(safe-area-inset-right))
    calc(20px + env(safe-area-inset-bottom))
    calc(16px + env(safe-area-inset-left));
}

.navmenu__bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.navmenu__title {
  font-family: var(--font-mono); font-size: 11.5px; font-weight: 600;
  letter-spacing: 0.1em; text-transform: uppercase; color: var(--blue-400);
  padding-left: 4px;
}
.navmenu__close {
  width: 44px; height: 44px; border-radius: 999px; margin-right: -6px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.08); border: 1px solid var(--border-strong);
  color: #fff; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.navmenu__links { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; }
.navmenu__links a {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  min-height: 56px; padding: 8px 4px;
  font-size: 19px; font-weight: 600; color: var(--text-onDark-soft);
  border-bottom: 1px solid rgba(255,255,255,0.07);
  -webkit-tap-highlight-color: transparent;
  /* staggered so the list assembles instead of appearing as one block */
  animation: menuLinkIn 380ms var(--ease-out) backwards;
  animation-delay: calc(70ms + var(--i) * 45ms);
}
.navmenu__links a .icon { opacity: 0.35; }
.navmenu__links a.is-active { color: var(--text-onDark-strong); }
.navmenu__links a.is-active .icon { opacity: 1; color: var(--blue-400); }
.navmenu__links a:active { color: var(--blue-400); }

@keyframes menuLinkIn {
  from { opacity: 0; translate: 0 14px; }
  to   { opacity: 1; translate: 0 0; }
}

.navmenu__cta {
  flex-shrink: 0; margin-top: 18px; width: 100%; padding: 15px 24px;
  animation: menuLinkIn 380ms var(--ease-out) 360ms backwards;
}

/* slide + fade, matching the page's single easing pair */
.navmenu-enter-active, .navmenu-leave-active {
  transition: opacity 280ms var(--ease-out), translate 280ms var(--ease-out);
}
.navmenu-enter-from, .navmenu-leave-to { opacity: 0; translate: 0 -14px; }

@media (prefers-reduced-motion: reduce) {
  .navmenu-enter-active, .navmenu-leave-active { transition: opacity 120ms linear; }
  .navmenu-enter-from, .navmenu-leave-to { translate: none; }
  .navmenu__links a, .navmenu__cta { animation: none; }
}
</style>
