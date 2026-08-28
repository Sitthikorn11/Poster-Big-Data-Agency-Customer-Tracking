<template>
  <section id="hero" class="hero">
    <div v-parallax="{ y: 70 }" class="hero-aurora" aria-hidden="true">
      <span class="hero-blob hero-blob--violet"></span>
      <span class="hero-blob hero-blob--cyan"></span>
      <span class="hero-blob hero-blob--indigo"></span>
    </div>
    <div v-parallax="{ y: 34 }" class="hero-grid-lines" aria-hidden="true"><span></span></div>
    <div class="hero-scan" aria-hidden="true"></div>
    <div v-if="showParticles" class="hero-particles" aria-hidden="true">
      <span v-for="p in particles" :key="p.id" class="hero-particle" :style="p.style"></span>
    </div>

    <div class="wrap hero-grid">
      <div>
        <h1 class="hero-title">
          <span class="hero-title__line hero-title__line--strong">ระบบติดตามการชำระเงินของลูกค้า</span><br />
          <span class="hero-title__line hero-title__line--accent grad-text">และการชำระเงินบริการต่างๆ ของบริษัท</span>
        </h1>
        <p class="hero-desc">
          เว็บแอปพลิเคชันสำหรับบริหารจัดการและติดตามการชำระเงินแบบครบวงจร รวมทั้ง "รายรับ" ที่ต้องเรียกเก็บจากลูกค้า
          และ "รายจ่าย" ค่าบริการภายนอก (คลาวด์ เซิร์ฟเวอร์ โดเมน ฯลฯ) ที่บริษัทต้องชำระ ไว้ในระบบเดียว
          พร้อมแจ้งเตือนอัตโนมัติผ่านอีเมลและ Slack และแดชบอร์ดสรุปภาพรวมทางการเงิน
        </p>
        <div class="hero-tags">
          <span class="hero-tag">จัดการรายรับ-รายจ่าย ครบในที่เดียว</span>
          <span class="hero-tag">ไม่พลาดทุกกำหนดชำระ</span>
        </div>
        <div class="hero-actions">
          <a href="#architecture" class="btn btn-primary btn-glow">ดูรายละเอียดโครงงาน<TheIcon name="arrow-right" :size="16" /></a>
          <a href="#usage" class="btn btn-ghost">วิธีการใช้งานระบบ</a>
        </div>
      </div>

      <div v-parallax="{ y: -22 }" class="hero-visual">
        <div v-tilt class="ledger-slip">
          <div class="ledger-slip__head">
            <div>
              <div class="ledger-slip__title">ใบสรุปรายการ</div>
              <div class="ledger-slip__period">รอบบัญชี · เดือนนี้ <span class="ledger-slip__stamp">ข้อมูลตัวอย่าง</span></div>
            </div>
            <div class="ledger-slip__no">เลขที่ #0247</div>
          </div>

          <div class="ledger-slip__rule"></div>

          <div class="ledger-slip__lines">
            <div
              v-for="(line, i) in ledgerLines"
              :key="line.label"
              class="ledger-line"
              :style="{ '--i': i }"
            >
              <span class="ledger-line__label">{{ line.label }}</span>
              <span class="ledger-line__leader" aria-hidden="true"></span>
              <span class="ledger-line__amount" :class="`ledger-line__amount--${line.tone}`">{{ line.tone === 'credit' ? '+' : '−' }}฿{{ line.amount }}</span>
            </div>
          </div>

          <div class="ledger-slip__rule ledger-slip__rule--double"></div>

          <div class="ledger-slip__total">
            <div class="ledger-slip__balance">
              <span class="ledger-slip__balance-label">ยอดคงเหลือสุทธิ</span>
              <span class="ledger-slip__balance-value tabular">฿{{ displayBalance.toLocaleString('th-TH') }}</span>
            </div>
          </div>
        </div>

        <div class="mock-float mock-float--invoice">
          <span class="icon-tile tile-inline tile-blue"><TheIcon name="invoice" :size="18" /></span>
          <div>
            <div class="mock-float__title">ใบแจ้งหนี้ #INV-0842</div>
            <div class="mock-float__meta">ครบกำหนดใน 5 วัน</div>
          </div>
        </div>

        <div class="mock-float mock-float--notify">
          <span class="icon-tile tile-inline tile-blue"><TheIcon name="bell" :size="18" /></span>
          <div class="mock-float__title">แจ้งเตือนอัตโนมัติ<br /><span class="mock-float__meta mock-float__meta--sub">อีเมล · Slack</span></div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import TheIcon from '../TheIcon.vue'
import { isMotionOff } from '../../motion'

const ledgerLines = [
  { label: 'บริษัท เอบีซี จำกัด', amount: '45,000', tone: 'credit' },
  { label: 'ใบแจ้งหนี้ #INV-0839', amount: '28,500', tone: 'credit' },
  { label: 'Cloud Server (AWS)', amount: '18,200', tone: 'debit' },
  { label: 'โดเมน + SSL Certificate', amount: '3,600', tone: 'debit' },
  { label: 'Slack Workspace', amount: '2,200', tone: 'debit' }
]
const NET_BALANCE = 49500

const displayBalance = ref(0)

/* drifting light specks — laid out once at setup so nothing recalculates on scroll */
const showParticles = ref(false)
const particles = Array.from({ length: 26 }, (_, id) => {
  const size = 2 + ((id * 7) % 5)
  return {
    id,
    style: {
      left: `${(id * 53) % 97}%`,
      top: `${(id * 37) % 92}%`,
      width: `${size}px`,
      height: `${size}px`,
      // base opacity + horizontal drift live as custom props so the keyframes can
      // twinkle against each speck's own brightness instead of a shared value
      '--o': (0.22 + ((id * 13) % 40) / 100).toFixed(2),
      '--dx': `${-16 + ((id * 11) % 34)}px`,
      animationDuration: `${9 + ((id * 5) % 9)}s`,
      animationDelay: `${-(id * 1.7).toFixed(1)}s`
    }
  }
})

const reduceMotion = () => isMotionOff()

function animateBalance() {
  const duration = 1000
  const start = performance.now()
  function tick(now) {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    displayBalance.value = Math.round(NET_BALANCE * eased)
    if (t < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

onMounted(() => {
  if (reduceMotion()) {
    displayBalance.value = NET_BALANCE
    return
  }
  showParticles.value = true
  setTimeout(animateBalance, 520)
})
</script>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 76px 0 96px;
}
/* The hero's gradient rides a masked layer rather than the section background:
   the whole page now has a lit backdrop of its own (`PageAmbience`), and a hard
   edge where this one stopped would read as a seam. It fades out over its last
   third so the hero melts into the page wash instead of ending on a line.
   Painted before `.hero-aurora` and friends in DOM order, so they still sit on
   top of it at full strength — the hero stays the loudest surface on the page. */
.hero::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(135deg, var(--navy-950) 0%, var(--blue-800) 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%);
          mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%);
}

/* aurora: three oversized blurred lights drifting on long, offset cycles so the
   backdrop never repeats a visible loop */
.hero-aurora { position: absolute; inset: 0; pointer-events: none; }
.hero-blob {
  position: absolute; display: block; border-radius: 999px;
  filter: blur(90px); will-change: transform;
  animation: auroraDrift 15s ease-in-out infinite alternate;
}
.hero-blob--violet { width: 460px; height: 460px; background: var(--blue-400); opacity: 0.20; top: -150px; right: -110px; }
.hero-blob--cyan   { width: 340px; height: 340px; background: #22D3EE;        opacity: 0.15; bottom: -130px; left: -90px; animation-name: auroraDrift2; animation-duration: 19s; animation-delay: -6s; }
.hero-blob--indigo { width: 520px; height: 520px; background: #5B4FE0;        opacity: 0.16; top: 24%; left: 34%; animation-name: auroraDrift3; animation-duration: 23s; animation-delay: -11s; filter: blur(120px); }

/* three separate paths — same duration family, different directions, so the
   backdrop reads as light shifting rather than one shape sliding */
@keyframes auroraDrift {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to   { transform: translate3d(-9%, 12%, 0) scale(1.22); }
}
@keyframes auroraDrift2 {
  from { transform: translate3d(0, 0, 0) scale(1.05); }
  to   { transform: translate3d(14%, -11%, 0) scale(0.90); }
}
@keyframes auroraDrift3 {
  from { transform: translate3d(-6%, 4%, 0) scale(0.95); }
  to   { transform: translate3d(10%, -9%, 0) scale(1.18); }
}

/* faint engineering grid, fading out before it reaches the text */
/* The mask and the pan are split across two elements on purpose: an animated
   `background-position` repaints the whole hero every frame, which is exactly
   the cost a phone can't take. The inner sheet is oversized and *translated*
   instead — composited — while the parent keeps the static fade mask, so the
   fade stays put while the grid slides under it. */
.hero-grid-lines {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.5; overflow: hidden;
  -webkit-mask-image: radial-gradient(120% 80% at 50% 0%, #000 0%, transparent 72%);
          mask-image: radial-gradient(120% 80% at 50% 0%, #000 0%, transparent 72%);
}
.hero-grid-lines > span {
  position: absolute; inset: -80px;
  background-image:
    linear-gradient(rgba(167,155,255,0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(167,155,255,0.05) 1px, transparent 1px);
  background-size: 64px 64px;
  animation: gridPan 26s linear infinite;
  will-change: transform;
}

/* one full cell per cycle, so the loop point is invisible */
@keyframes gridPan {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(64px, 64px, 0); }
}

/* a slow bar of light sweeping down the hero — pure transform, so it is the
   cheapest bit of life on the page and the one a phone least wants to lose */
.hero-scan {
  position: absolute; left: 0; right: 0; top: 0; height: 32%;
  pointer-events: none;
  background: linear-gradient(180deg,
    rgba(167,155,255,0) 0%,
    rgba(167,155,255,0.05) 44%,
    rgba(207,201,255,0.11) 53%,
    rgba(167,155,255,0.04) 62%,
    rgba(167,155,255,0) 100%);
  animation: heroScan 7.5s cubic-bezier(0.45, 0, 0.35, 1) infinite;
  will-change: transform, opacity;
}
@keyframes heroScan {
  0%        { transform: translate3d(0, -110%, 0); opacity: 0; }
  14%, 72%  { opacity: 1; }
  100%      { transform: translate3d(0, 330%, 0); opacity: 0; }
}

.hero-particles { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.hero-particle {
  position: absolute; border-radius: 999px; background: #CFC9FF;
  box-shadow: 0 0 8px rgba(167,155,255,0.9);
  opacity: var(--o);
  animation-name: particleFloat;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  will-change: transform, opacity;
}
@keyframes particleFloat {
  from { transform: translate3d(0, 22px, 0); opacity: calc(var(--o) * 0.35); }
  to   { transform: translate3d(var(--dx), -46px, 0); opacity: var(--o); }
}
@media (max-width: 900px) {
  /* thinned rather than gutted: 16 of the 26 specks still read as a drifting
     field, which is the point of them */
  .hero-particle:nth-child(n + 17) { display: none; }
  /* a 90px blur over a near-full-screen element is the most expensive paint on
     the page; half the radius reads the same at this size and scrolls clean */
  .hero-blob { filter: blur(48px); }
  .hero-blob--indigo { filter: blur(64px); }
}

.hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: center; }
@media (max-width: 900px) {
  .hero { padding: 52px 0 68px; }
  .hero-grid { grid-template-columns: 1fr; gap: 34px; }
}

.hero-title { font-size: clamp(30px, 4.4vw, 52px); font-weight: 800; line-height: 1.22; letter-spacing: -0.015em; margin-bottom: 20px; }
.hero-title__line { display: inline-block; }
.hero-title__line--strong { color: var(--text-onDark-strong); font-weight: 800; }
/* lighter weight on the second line so the pair reads as one headline with a
   deliberate weight break, not two competing shouts */
.hero-title__line--accent { font-weight: 500; letter-spacing: -0.005em; }

.hero-desc { font-size: 16.5px; color: #D7E1F2; max-width: 560px; line-height: 1.8; margin-bottom: 30px; }

.hero-tags { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 34px; }
.hero-tag {
  font-size: 13.5px; font-weight: 700; color: var(--text-onDark-strong);
  background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16);
  padding: 8px 16px; border-radius: 999px;
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  transition: border-color var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out),
              transform var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .hero-tag:hover {
    border-color: rgba(167,155,255,0.55); background: rgba(124,108,255,0.16);
    transform: translateY(-2px);
  }
}
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }

@media (max-width: 480px) {
  .hero-desc { font-size: 15.5px; line-height: 1.75; margin-bottom: 24px; }
  .hero-tags { gap: 8px; margin-bottom: 26px; }
  .hero-tag { font-size: 12.5px; padding: 7px 13px; backdrop-filter: none; -webkit-backdrop-filter: none; }
  /* full-width buttons stack cleanly and give a comfortable tap target */
  .hero-actions { flex-direction: column; align-items: stretch; gap: 10px; }
  .hero-actions .btn { width: 100%; padding: 14px 22px; }
}

/* the primary CTA keeps a slow breathing halo so the eye lands on it first */
.btn-glow { position: relative; }
.btn-glow::before {
  content: ""; position: absolute; inset: -3px; border-radius: 11px; z-index: -1;
  background: linear-gradient(120deg, var(--blue-500), #22D3EE, var(--blue-500));
  filter: blur(14px); opacity: 0.55;
  animation: ctaPulse 3.6s ease-in-out infinite;
}
@keyframes ctaPulse {
  0%, 100% { opacity: 0.38; transform: scale(0.99); }
  50%      { opacity: 0.72; transform: scale(1.03); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-blob, .hero-particle, .hero-grid-lines > span { animation: none; }
  .hero-particles, .hero-scan { display: none; }
  .btn-glow::before { animation: none; opacity: 0.45; }
}

.hero-visual { position: relative; min-height: 380px; }

/* ledger-slip: the page's signature — a live glass statement panel, glowing on the void */
.ledger-slip {
  position: relative;
  /* three stacked layers, painted top-down: a specular sheet in the upper-left
     corner, a violet bloom rising from the lower-right, then the glass tint —
     one flat fill is what made the panel read as a plain box */
  background:
    radial-gradient(120% 78% at 14% -10%, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0) 56%),
    radial-gradient(92% 62% at 88% 110%, rgba(124,108,255,0.18) 0%, rgba(124,108,255,0) 64%),
    linear-gradient(158deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.032) 46%, rgba(255,255,255,0.058) 100%);
  border: 1px solid var(--border-strong);
  border-radius: 24px;
  max-width: 390px;
  margin: 0 auto;
  padding: 30px 28px;
  backdrop-filter: blur(28px) saturate(135%); -webkit-backdrop-filter: blur(28px) saturate(135%);
  /* the tight 2px shadow is what sets the panel *on* the void instead of
     floating in a soft haze — the wide one alone reads as fog */
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.14),
    inset 0 -1px 0 rgba(255,255,255,0.04),
    0 2px 6px -2px rgba(0,0,0,0.5),
    0 30px 60px -20px rgba(0,0,0,0.7),
    0 0 90px -15px var(--glow-violet);
  /* `backwards` (not `forwards`) so the finished animation stops asserting a
     transform — otherwise it would outrank the pointer-tilt transform */
  animation: ledgerSlipIn 0.6s ease 80ms backwards;
}

/* the bezel: a 1px ring whose brightness travels around the edge, so the panel
   catches light like milled metal rather than sitting in a flat white outline.
   `::after` is already spoken for by `.tilt`'s pointer light — this is `::before`. */
.ledger-slip::before {
  content: ""; position: absolute; inset: -1px; border-radius: inherit;
  padding: 1px; pointer-events: none;
  background: linear-gradient(150deg,
    rgba(255,255,255,0.60) 0%,
    rgba(167,155,255,0.34) 24%,
    rgba(255,255,255,0.05) 50%,
    rgba(124,108,255,0.32) 74%,
    rgba(255,255,255,0.32) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          mask-composite: exclude;
}
/* pull the tilt light out to the same ring so the two edges coincide on hover */
.ledger-slip::after { inset: -1px; }
@supports (mask-composite: exclude) or (-webkit-mask-composite: xor) {
  /* the bezel covers the border box exactly; the flat border underneath would
     only double the edge up to 2px */
  .ledger-slip { border-color: transparent; }
}
@media (hover: hover) {
  .ledger-slip:hover { box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.18),
    inset 0 -1px 0 rgba(255,255,255,0.05),
    0 2px 6px -2px rgba(0,0,0,0.5),
    0 34px 70px -22px rgba(0,0,0,0.75),
    0 0 120px -12px var(--glow-violet); }
}
@keyframes ledgerSlipIn {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

.ledger-slip__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
/* the display face on the panel title ties it to the page's headings — at
   14.5px/800 it was reading as UI chrome rather than a document masthead */
.ledger-slip__title { font-family: var(--font-display); font-size: 16.5px; font-weight: 700; color: var(--ink); letter-spacing: 0.005em; }
.ledger-slip__period { font-size: 11.5px; color: var(--ink-mute); margin-top: 3px; }
.ledger-slip__no { font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; letter-spacing: 0.07em; color: var(--ink-mute); white-space: nowrap; margin-top: 2px; }

/* hairlines that fade at both ends and brighten toward the middle — the same
   idea as the section seam, so a rule separates without ever looking boxed-in */
.ledger-slip__rule {
  border: 0; height: 1px; margin: 18px 0 12px;
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.16) 14%, rgba(167,155,255,0.40) 50%, rgba(255,255,255,0.16) 86%, transparent 100%);
}
/* the closing rule is a statement's engraved double line: two hairlines with a
   2px gutter, drawn as two background layers on one element */
.ledger-slip__rule--double {
  height: 4px; margin: 16px 0 0;
  background:
    linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 12%, rgba(167,155,255,0.55) 50%, rgba(255,255,255,0.22) 88%, transparent 100%) 0 0 / 100% 1px no-repeat,
    linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.10) 16%, rgba(167,155,255,0.26) 50%, rgba(255,255,255,0.10) 84%, transparent 100%) 0 3px / 100% 1px no-repeat;
}

.ledger-line {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 6px 0;
  animation: ledgerPrint 0.5s ease backwards;
  animation-delay: calc(680ms + var(--i) * 90ms);
}
.ledger-line__label { flex: 0 1 auto; font-size: 13px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* dot leader, straight off a printed statement: it ties each label to its own
   amount and is what makes the column read as a ledger instead of a list */
.ledger-line__leader {
  flex: 1 1 14px; min-width: 14px; align-self: center;
  height: 1px; transform: translateY(2px);
  background-image: radial-gradient(circle, rgba(255,255,255,0.20) 0.9px, transparent 1px);
  background-size: 5px 1px; background-repeat: repeat-x;
  /* fade both ends so the dots emerge out of the gap instead of butting hard
     against the label and the figure — a hard-ended run reads as a contents
     page, this reads as engraving */
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 24%, #000 76%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, #000 24%, #000 76%, transparent 100%);
}
.ledger-line__amount { font-family: var(--font-mono); font-weight: 600; font-size: 12.5px; font-variant-numeric: tabular-nums; letter-spacing: 0.01em; white-space: nowrap; flex-shrink: 0; }
/* the halo is what keeps credit/debit reading as lit figures on glass rather
   than flat colored text — kept dim enough that the total still wins the eye */
.ledger-line__amount--credit { color: var(--credit-400); text-shadow: 0 0 18px rgba(74,222,128,0.30); }
.ledger-line__amount--debit { color: var(--debit-400); text-shadow: 0 0 18px rgba(248,113,113,0.26); }

/* the total sits on its own plate so the eye lands on the number last and stays */
.ledger-slip__total {
  margin-top: 14px; padding: 14px 16px 13px; border-radius: 16px;
  background: linear-gradient(140deg, rgba(124,108,255,0.20) 0%, rgba(124,108,255,0.06) 58%, rgba(34,211,238,0.08) 100%);
  border: 1px solid rgba(167,155,255,0.22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 10px 26px -18px rgba(124,108,255,0.9);
}
.ledger-slip__balance { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.ledger-slip__balance-label { font-size: 12.5px; font-weight: 700; color: var(--ink-soft); }
.ledger-slip__balance-value {
  font-family: var(--font-mono); font-size: 25px; font-weight: 700; letter-spacing: -0.01em;
  background: linear-gradient(105deg, #FFFFFF 0%, #D9D4FF 34%, #A79BFF 64%, #C9F2FA 100%);
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  /* text-shadow can't reach glyphs whose fill is clipped away — drop-shadow
     works off the rendered shape, so the glow survives the gradient clip */
  filter: drop-shadow(0 0 18px rgba(167,155,255,0.45));
}

.ledger-slip__stamp {
  display: inline-block; margin-left: 5px; vertical-align: 1px;
  font-size: 10px; font-weight: 700; letter-spacing: 0.03em;
  color: var(--blue-200);
  background: linear-gradient(140deg, rgba(167,155,255,0.26), rgba(124,108,255,0.10));
  border: 1px solid rgba(167,155,255,0.34); border-radius: 6px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.18);
  padding: 1px 7px;
}

/* Phone overrides for the slip live *after* every base rule above on purpose:
   a media query adds no specificity, so up at the top of the block the base
   font sizes below simply outranked them and never shrank. */
@media (max-width: 480px) {
  /* tighter box + smaller line type so the longest entry
     ("โดเมน + SSL Certificate") still fits without the ellipsis */
  /* the blur stays: unlike a section card, this panel sits over the hero's
     aurora, so there is something behind it for the glass to actually bend */
  .ledger-slip { padding: 22px 18px; border-radius: 20px; backdrop-filter: blur(18px) saturate(130%); -webkit-backdrop-filter: blur(18px) saturate(130%); }
  .ledger-slip__title { font-size: 15px; }
  .ledger-line__label { font-size: 12.5px; }
  .ledger-line__amount { font-size: 12px; }
  /* the leader is the first thing to go — those labels need every pixel */
  .ledger-line__leader { display: none; }
  .ledger-line { gap: 12px; }
  .ledger-slip__total { padding: 12px 14px; border-radius: 14px; }
  .ledger-slip__balance-value { font-size: 21px; }
}

@keyframes ledgerPrint {
  from { opacity: 0; transform: translateX(-6px); }
  to { opacity: 1; transform: translateX(0); }
}
@media (prefers-reduced-motion: reduce) {
  .ledger-slip, .ledger-line { animation: none; }
}

.mock-float {
  position: absolute; border-radius: 16px;
  padding: 13px 16px;
  /* same material recipe as the slip, one notch quieter — the chips are
     satellites and shouldn't compete with the panel for light */
  background:
    radial-gradient(130% 95% at 8% -25%, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 60%),
    linear-gradient(155deg, rgba(255,255,255,0.095) 0%, rgba(255,255,255,0.035) 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.14),
    0 2px 5px -2px rgba(0,0,0,0.5),
    0 20px 42px -16px rgba(0,0,0,0.72),
    0 0 46px -20px var(--glow-violet);
  display: flex; align-items: center; gap: 11px;
  border: 1px solid rgba(255,255,255,0.16);
  backdrop-filter: blur(20px) saturate(135%); -webkit-backdrop-filter: blur(20px) saturate(135%);
}
/* the chip tiles are jewels, not flat swatches: a lit gradient with its own
   ring, sized down from the 46px section-card tile */
.mock-float .icon-tile {
  width: 38px; height: 38px; border-radius: 11px;
  background: linear-gradient(145deg, rgba(167,155,255,0.32), rgba(124,108,255,0.12));
  border: 1px solid rgba(167,155,255,0.26);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.20);
  color: var(--blue-200);
}
.mock-float--invoice {
  left: -26px; top: -42px; max-width: 220px;
  animation: floatCard 7s ease-in-out infinite;
}
.mock-float--notify {
  right: -20px; bottom: -22px;
  animation: floatCard 8.5s ease-in-out infinite reverse;
}
@keyframes floatCard {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-10px); }
}
@keyframes floatCardShort {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-5px); }
}
@media (prefers-reduced-motion: reduce) { .mock-float { animation: none; } }

/* Phone: the chips stay — they are half of what makes the hero read as a
   product shot rather than a paragraph — but they tuck into the panel's own
   corners instead of hanging off its sides, where the gutter would clip them.
   The visual's padding is what keeps them clear of the panel's first and last
   line of type; the chips only ever overlap its rounded corners.

   These live *after* the base rules on purpose — a media query adds no
   specificity, so hoisting them up with the other 900px overrides would let the
   later `min-height: 380px` and the base offsets win. */
@media (max-width: 900px) {
  /* the padding is what buys the chips their room: enough for the chip height
     plus the float animation's swing, so neither ever dips onto the panel's
     first or last line of type */
  .hero-visual { min-height: 0; padding: 44px 0 50px; }
  .mock-float { padding: 8px 12px; gap: 9px; border-radius: 13px; }
  /* a shorter swing here — the chips sit closer to the panel than they do on a
     desktop, so the desktop's 10px would eat the clearance above */
  .mock-float--invoice, .mock-float--notify { animation-name: floatCardShort; }
  .mock-float .icon-tile { width: 30px; height: 30px; border-radius: 9px; }
  .mock-float__title { font-size: 11.5px; }
  .mock-float__meta { font-size: 10px; }
  .mock-float--invoice { left: 0; top: 0; max-width: 196px; }
  .mock-float--notify { right: 0; bottom: 0; }
}
@media (max-width: 380px) {
  /* any wider and the two chips would meet over the middle of the panel */
  .mock-float--invoice { max-width: 164px; }
  .mock-float__title { font-size: 11px; }
}
.mock-float__title { font-size: 12.5px; font-weight: 700; color: var(--ink); letter-spacing: 0.002em; }
.mock-float__meta { font-size: 11px; font-weight: 700; color: var(--blue-400); font-family: var(--font-mono); letter-spacing: 0.01em; }
.mock-float__meta--sub { font-weight: 500; color: var(--ink-mute); font-family: inherit; }
</style>
