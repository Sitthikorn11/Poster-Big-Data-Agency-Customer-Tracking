<template>
  <section id="objectives" class="section section--dark">
    <div class="wrap" style="position:relative;">
      <div v-reveal class="eyebrow eyebrow--dark"><span class="eyebrow__num">§02</span>วัตถุประสงค์</div>
      <h2 v-reveal="1" class="section-title">สิ่งที่โครงงานนี้ตั้งใจแก้ไข</h2>
      <div class="obj-columns">
        <div v-for="(o, i) in objectives" :key="o.title" v-reveal="i" class="obj-col" :class="{ 'obj-col--first': i === 0 }">
          <TheIcon :name="o.icon" :size="32" class="obj-col__icon" :style="{ color: o.color }" />
          <div class="h3t h3t--onDark obj-col__title">{{ o.title }}</div>
          <div class="p-sub-light">{{ o.desc }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'

const objectives = [
  {
    icon: 'database', color: 'var(--blue-400)',
    title: 'เชื่อมโยงข้อมูลต้นทุนและรายได้',
    desc: 'ออกแบบโครงสร้างฐานข้อมูลและส่วนติดต่อผู้ใช้งาน ให้เชื่อมโยงข้อมูลระหว่างต้นทุนค่าบริการและรายรับจากลูกค้าได้อย่างมีประสิทธิภาพ'
  },
  {
    icon: 'bell', color: 'var(--blue-400)',
    title: 'แจ้งเตือนกำหนดชำระอัตโนมัติ',
    desc: 'พัฒนาระบบจัดการตารางกำหนดการชำระเงินและรอบเรียกเก็บเงิน พร้อมระบบแจ้งเตือนอัตโนมัติผ่านอีเมลและช่องทางสื่อสารภายในองค์กร (Slack)'
  },
  {
    icon: 'flask', color: 'var(--blue-400)',
    title: 'ทดสอบความถูกต้องก่อนใช้งานจริง',
    desc: 'ทดสอบประสิทธิภาพและความถูกต้องของระบบ ทั้งความแม่นยำของการแจ้งเตือนและความสมบูรณ์ของการบันทึกข้อมูล ก่อนนำไปใช้งานจริง'
  }
]
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--text-onDark-strong); margin-bottom: 48px; max-width: 640px; }

.obj-columns { display: grid; grid-template-columns: repeat(3, 1fr); }
.obj-col { padding: 0 32px; border-left: 1px solid rgba(255,255,255,0.12); }
.obj-col--first { border-left: none; padding-left: 0; }
.obj-col__icon {
  margin-bottom: 22px;
  filter: drop-shadow(0 0 14px var(--glow-violet));
  transition: transform var(--ease-dur) var(--ease-out), filter var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .obj-col:hover .obj-col__icon {
    transform: translateY(-3px);
    filter: drop-shadow(0 0 22px var(--glow-violet));
  }
}
.obj-col__title { margin-bottom: 10px; }

@media (max-width: 820px) {
  .obj-columns { grid-template-columns: 1fr; gap: 36px; }
  .obj-col { border-left: none; padding: 28px 0 0; border-top: 1px solid rgba(255,255,255,0.12); }
  .obj-col--first { border-top: none; padding-top: 0; }
}
@media (max-width: 640px) {
  .section-title { margin-bottom: 34px; }
  .obj-columns { gap: 26px; }
  .obj-col { padding-top: 22px; }
  .obj-col__icon { margin-bottom: 14px; }
}
</style>
