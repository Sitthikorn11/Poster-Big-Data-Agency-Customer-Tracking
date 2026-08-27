<template>
  <section id="usage" class="section section--light">
    <div class="wrap">
      <div v-reveal class="eyebrow eyebrow--light"><span class="eyebrow__num">§05</span>แนะนำการใช้งานระบบเบื้องต้น</div>
      <h2 v-reveal="1" class="section-title">เริ่มต้นใช้งานใน 6 ขั้นตอน</h2>
      <div class="timeline">
        <div v-for="(s, i) in steps" :key="s.title" v-reveal="i" class="timeline-item">
          <div class="timeline-node">
            <span class="timeline-num" :class="s.tone && `timeline-num--${s.tone}`">{{ i + 1 }}</span>
            <span v-if="i < steps.length - 1" class="timeline-line">
              <span class="timeline-line__fill" :class="s.tone && `timeline-line__fill--${s.tone}`"></span>
            </span>
          </div>
          <div class="timeline-body" :class="{ 'timeline-body--last': i === steps.length - 1 }">
            <div class="h3t">{{ s.title }}</div>
            <div class="p-sub">{{ s.desc }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const steps = [
  { title: 'เข้าสู่ระบบด้วยบัญชี Google Workspace', desc: 'ระบบตรวจสอบโดเมนอีเมลที่ได้รับอนุญาตโดยอัตโนมัติ' },
  { title: 'ตั้งค่าข้อมูลหลัก', desc: 'เพิ่มข้อมูลผู้ใช้งาน/สิทธิ์ ลูกค้าและผู้ติดต่อ Application ของลูกค้า Platform และบัญชีบริการภายนอก' },
  { title: 'จัดการฝั่งรายรับ', desc: 'กำหนดบริการที่ให้แก่ลูกค้าและรอบเรียกเก็บเงิน ระบบจะสร้างรายการเรียกเก็บเงินและใบแจ้งหนี้ให้อัตโนมัติ', tone: 'credit' },
  { title: 'จัดการฝั่งรายจ่าย', desc: 'บันทึกค่าใช้จ่ายที่ต้องชำระให้ผู้ให้บริการภายนอก กำหนดรอบชำระเงิน และแนบหลักฐานเมื่อชำระเสร็จ', tone: 'debit' },
  { title: 'ตั้งค่าการแจ้งเตือน', desc: 'ตั้งค่าการแจ้งเตือนผ่านอีเมล/Slack ให้เหมาะกับทีมงาน' },
  { title: 'ติดตามภาพรวมผ่าน Dashboard', desc: 'ดูรายงานสรุปเมื่อต้องการวิเคราะห์ข้อมูล' }
]
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--ink); margin-bottom: 48px; max-width: 640px; }
.timeline { max-width: 720px; margin: 0 auto; }
.timeline-item { display: flex; gap: 20px; }
.timeline-node { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }

/* Step markers sit unlit until their row scrolls in, then take colour and glow —
   so the column reads as a path that lights up ahead of you. */
.timeline-num {
  position: relative;
  width: 40px; height: 40px; border-radius: 999px;
  background: rgba(255,255,255,0.05);
  border: 1.5px solid var(--border-strong);
  color: var(--ink-mute); font-weight: 700; font-size: 15px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  transition: background 620ms var(--ease-out), color 620ms var(--ease-out),
              border-color 620ms var(--ease-out), box-shadow 620ms var(--ease-out);
}
.timeline-item.is-revealed .timeline-num {
  background: linear-gradient(135deg, var(--blue-500), var(--blue-600));
  border-color: transparent; color: #fff;
  box-shadow: 0 0 22px -4px var(--glow-violet);
}
.timeline-item.is-revealed .timeline-num--credit {
  background: linear-gradient(135deg, var(--credit-500), var(--credit-600));
  box-shadow: 0 0 22px -4px rgba(34,197,94,0.7);
}
.timeline-item.is-revealed .timeline-num--debit {
  background: linear-gradient(135deg, var(--debit-500), var(--debit-600));
  box-shadow: 0 0 22px -4px rgba(239,68,68,0.7);
}

.timeline-line {
  position: relative; width: 2px; flex: 1; margin: 4px 0;
  background: var(--border); border-radius: 2px; overflow: hidden;
}
.timeline-line__fill {
  position: absolute; inset: 0; border-radius: 2px;
  background: linear-gradient(180deg, var(--blue-500), rgba(124,108,255,0.25));
  transform: scaleY(0); transform-origin: top center;
  transition: transform 760ms var(--ease-out) 180ms;
}
.timeline-line__fill--credit { background: linear-gradient(180deg, var(--credit-500), rgba(34,197,94,0.25)); }
.timeline-line__fill--debit { background: linear-gradient(180deg, var(--debit-500), rgba(239,68,68,0.25)); }
.timeline-item.is-revealed .timeline-line__fill { transform: scaleY(1); }

.timeline-body { padding-bottom: 32px; }
.timeline-body--last { padding-bottom: 0; }

@media (max-width: 640px) {
  .section-title { margin-bottom: 32px; }
  .timeline-item { gap: 14px; }
  .timeline-num { width: 34px; height: 34px; font-size: 14px; }
  .timeline-body { padding-bottom: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .timeline-num, .timeline-line__fill { transition: none; }
}
</style>
