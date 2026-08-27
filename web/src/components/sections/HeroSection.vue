<template>
  <section id="hero" class="hero">
    <div class="hero-aurora" aria-hidden="true">
      <span class="hero-blob hero-blob--violet"></span>
      <span class="hero-blob hero-blob--cyan"></span>
      <span class="hero-blob hero-blob--indigo"></span>
    </div>
    <div class="hero-grid-lines" aria-hidden="true"></div>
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

      <div class="hero-visual">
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
              <span class="ledger-line__amount" :class="`ledger-line__amount--${line.tone}`">{{ line.tone === 'credit' ? '+' : '−' }}฿{{ line.amount }}</span>
            </div>
          </div>

          <div class="ledger-slip__rule ledger-slip__rule--double"></div>

          <div class="ledger-slip__balance">
            <span>ยอดคงเหลือสุทธิ</span>
            <span class="ledger-slip__balance-value tabular">฿{{ displayBalance.toLocaleString('th-TH') }}</span>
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
  background: linear-gradient(135deg, var(--navy-950) 0%, var(--blue-800) 100%);
  overflow: hidden;
  padding: 76px 0 96px;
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
.hero-grid-lines {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.5;
  background-image:
    linear-gradient(rgba(167,155,255,0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(167,155,255,0.05) 1px, transparent 1px);
  background-size: 64px 64px;
  animation: gridPan 26s linear infinite;
  -webkit-mask-image: radial-gradient(120% 80% at 50% 0%, #000 0%, transparent 72%);
          mask-image: radial-gradient(120% 80% at 50% 0%, #000 0%, transparent 72%);
}

/* one full cell per cycle, so the loop point is invisible */
@keyframes gridPan {
  from { background-position: 0 0; }
  to   { background-position: 64px 64px; }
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
  /* fewer specks on phones — the drift is decorative, not structural */
  .hero-particle:nth-child(n + 8) { display: none; }
  .hero-blob--indigo { display: none; }
  /* a 90px blur over a near-full-screen element is the most expensive paint on
     the page; half the radius reads the same at this size and scrolls clean */
  .hero-blob { filter: blur(48px); }
  .hero-grid-lines { animation: none; }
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
  .hero-blob, .hero-particle, .hero-grid-lines { animation: none; }
  .hero-particles { display: none; }
  .btn-glow::before { animation: none; opacity: 0.45; }
}

.hero-visual { position: relative; min-height: 380px; }

/* ledger-slip: the page's signature — a live glass statement panel, glowing on the void */
.ledger-slip {
  position: relative;
  background: var(--surface-alt);
  border: 1px solid var(--border-strong);
  border-radius: 22px;
  max-width: 390px;
  margin: 0 auto;
  padding: 28px 26px 32px;
  backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.08),
    0 30px 60px -20px rgba(0,0,0,0.65),
    0 0 90px -15px var(--glow-violet);
  /* `backwards` (not `forwards`) so the finished animation stops asserting a
     transform — otherwise it would outrank the pointer-tilt transform */
  animation: ledgerSlipIn 0.6s ease 80ms backwards;
}
@media (hover: hover) {
  .ledger-slip:hover { box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.10),
    0 34px 70px -22px rgba(0,0,0,0.7),
    0 0 120px -12px var(--glow-violet); }
}
@media (max-width: 480px) {
  /* tighter box + smaller line type so the longest entry
     ("โดเมน + SSL Certificate") still fits without the ellipsis */
  .ledger-slip { padding: 22px 18px 24px; border-radius: 18px; backdrop-filter: none; -webkit-backdrop-filter: none; }
  .ledger-line__label { font-size: 12.5px; }
  .ledger-line__amount { font-size: 12px; }
  .ledger-slip__balance-value { font-size: 20px; }
}
@keyframes ledgerSlipIn {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

.ledger-slip__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
.ledger-slip__title { font-size: 14.5px; font-weight: 800; color: var(--ink); letter-spacing: -0.005em; }
.ledger-slip__period { font-size: 11.5px; color: var(--ink-mute); margin-top: 2px; }
.ledger-slip__no { font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--ink-mute); white-space: nowrap; }

.ledger-slip__rule { border-top: 1px solid var(--border); margin: 16px 0 10px; }
.ledger-slip__rule--double { border-top: 1.5px solid var(--border-strong); margin: 14px 0 12px; }

.ledger-line {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 5px 0;
  animation: ledgerPrint 0.5s ease backwards;
  animation-delay: calc(680ms + var(--i) * 90ms);
}
.ledger-line__label { font-size: 13px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ledger-line__amount { font-family: var(--font-mono); font-weight: 600; font-size: 12.5px; white-space: nowrap; flex-shrink: 0; }
.ledger-line__amount--credit { color: var(--credit-400); }
.ledger-line__amount--debit { color: var(--debit-400); }

.ledger-slip__balance { display: flex; align-items: baseline; justify-content: space-between; font-weight: 800; }
.ledger-slip__balance-value { font-family: var(--font-mono); font-size: 22px; color: var(--blue-400); text-shadow: 0 0 24px var(--glow-violet); }

.ledger-slip__stamp {
  display: inline-block; margin-left: 4px;
  font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
  color: var(--blue-400); border: 1px solid var(--border-strong); border-radius: 5px;
  padding: 1px 6px;
}

@keyframes ledgerPrint {
  from { opacity: 0; transform: translateX(-6px); }
  to { opacity: 1; transform: translateX(0); }
}
@media (prefers-reduced-motion: reduce) {
  .ledger-slip, .ledger-line { animation: none; }
}

.mock-float {
  position: absolute; background: var(--surface-alt); border-radius: 14px;
  padding: 12px 14px; box-shadow: 0 18px 38px -14px rgba(0,0,0,0.55);
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border);
  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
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
@media (prefers-reduced-motion: reduce) { .mock-float { animation: none; } }

/* Phone: the chips are dropped and the panel stops reserving room for them.
   These two live *after* the base rules on purpose — a media query adds no
   specificity, so hoisting them up with the other 900px overrides would let the
   later `display: flex` / `min-height: 380px` win and put the chips back. */
@media (max-width: 900px) {
  .mock-float { display: none; }
  .hero-visual { min-height: 0; }
}
.mock-float__title { font-size: 12px; font-weight: 700; color: var(--ink); }
.mock-float__meta { font-size: 11px; font-weight: 700; color: var(--blue-400); font-family: var(--font-mono); }
.mock-float__meta--sub { font-weight: 500; color: var(--ink-mute); font-family: inherit; }
</style>
