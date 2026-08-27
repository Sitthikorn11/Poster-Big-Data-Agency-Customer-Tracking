<template>
  <section class="cta-section">
    <div class="cta-aurora" aria-hidden="true"></div>
    <div class="wrap cta-wrap">
      <h2 v-reveal class="cta-title">สนใจโครงงานนี้เพิ่มเติม?</h2>
      <p v-reveal="1" class="cta-desc">ดูรายละเอียดสถาปัตยกรรมระบบแบบเต็ม หรือติดต่อทีมผู้จัดทำเพื่อสอบถามข้อมูลเพิ่มเติม</p>
      <a v-reveal="2" href="#team" class="btn btn-cta">ติดต่อทีมผู้จัดทำ<TheIcon name="arrow-right" :size="16" /></a>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'
</script>

<style scoped>
.cta-section {
  position: relative; overflow: hidden;
  background: linear-gradient(135deg, var(--blue-700), var(--blue-500));
  padding: 84px 0;
}
/* a slow sheen drifting across the panel keeps the block from reading as flat ink */
.cta-aurora {
  position: absolute; inset: -30%;
  background: radial-gradient(closest-side, rgba(255,255,255,0.28), transparent 70%),
              radial-gradient(closest-side at 70% 60%, rgba(34,211,238,0.35), transparent 70%);
  filter: blur(60px); opacity: 0.55; pointer-events: none;
  animation: ctaDrift 24s ease-in-out infinite alternate;
}
@keyframes ctaDrift {
  from { transform: translate3d(-6%, -4%, 0) scale(1); }
  to   { transform: translate3d(8%, 6%, 0) scale(1.15); }
}

.cta-wrap { position: relative; text-align: center; max-width: 640px; }
.cta-title { font-size: clamp(26px, 3.4vw, 38px); color: #fff; margin-bottom: 16px; letter-spacing: -0.015em; }
.cta-desc { font-size: 16px; color: rgba(255,255,255,0.9); line-height: 1.8; margin-bottom: 32px; }
.btn-cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 9px;
  padding: 15px 30px; font-size: 15px; font-weight: 700; border-radius: 8px;
  background: #fff; color: var(--blue-700);
  box-shadow: 0 16px 40px -16px rgba(0,0,0,0.6);
  transition: transform var(--ease-dur) var(--ease-out),
              box-shadow var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out);
}
.btn-cta .icon { transition: transform var(--ease-dur) var(--ease-out); }
@media (hover: hover) {
  .btn-cta:hover {
    background: #fff; color: var(--blue-800);
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 22px 50px -16px rgba(0,0,0,0.7), 0 0 0 6px rgba(255,255,255,0.18);
  }
  .btn-cta:hover .icon { transform: translateX(3px); }
}
@media (max-width: 640px) {
  .cta-section { padding: 60px 0; }
  .cta-desc { font-size: 15.5px; margin-bottom: 26px; }
  .btn-cta { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .cta-aurora { animation: none; }
  .btn-cta:hover { transform: none; }
}
</style>
