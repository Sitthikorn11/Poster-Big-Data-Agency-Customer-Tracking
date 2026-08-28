<template>
  <section id="benefits" class="section section--dark">
    <div class="wrap" style="position:relative;">
      <div v-reveal class="eyebrow eyebrow--dark"><span class="eyebrow__num">§04</span>ประโยชน์ที่ได้รับ</div>
      <h2 v-reveal="1" class="section-title">ประโยชน์ที่ได้รับจากโครงงาน</h2>
      <div class="benefit-list">
        <div v-for="(b, i) in benefits" :key="b.title" v-reveal="i" class="benefit-row" :class="{ 'benefit-row--last': i === benefits.length - 1 }">
          <span class="benefit-check"><TheIcon name="check" :size="14" /></span>
          <div>
            <div class="h3t h3t--onDark">{{ b.title }}</div>
            <div class="p-sub-light">{{ b.desc }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'

const benefits = [
  {
    title: 'ได้โครงสร้างฐานข้อมูลและส่วนติดต่อผู้ใช้งาน',
    desc: 'ที่สามารถเชื่อมโยงข้อมูลต้นทุนค่าใช้บริการและรายรับจากการให้บริการลูกค้าได้อย่างเป็นระบบ'
  },
  {
    title: 'ได้ระบบติดตามการชำระเงินลูกค้าและการชำระค่าบริการที่สามารถใช้งานได้จริง',
    desc: 'ช่วยลดข้อผิดพลาดในการทำงาน รองรับการจัดการกำหนดการชำระเงิน การแจ้งเตือนอัตโนมัติผ่านอีเมลและระบบสื่อสารภายในองค์กร รวมถึงการจัดเก็บเอกสารอย่างเป็นระเบียบ'
  },
  {
    title: 'ได้ผลการประเมินประสิทธิภาพและความถูกต้องของระบบ',
    desc: 'ทั้งด้านการแจ้งเตือนและการบันทึกข้อมูล เพื่อยืนยันความพร้อมของระบบก่อนนำไปใช้งานจริงและสนับสนุนการบริหารจัดการขององค์กร'
  }
]
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--text-onDark-strong); margin-bottom: 44px; max-width: 640px; }
.benefit-list { display: flex; flex-direction: column; }
.benefit-row {
  display: flex; gap: 18px; align-items: flex-start; padding: 22px 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  transition: padding-left var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .benefit-row:hover { padding-left: 8px; }
}
.benefit-row--last { border-bottom: none; }
/* the copy is long-form sentences, not short labels — cap the measure so a wide
   screen doesn't stretch a line the full width of the wrap */
.benefit-row > div { max-width: 900px; }
.benefit-check {
  width: 24px; height: 24px; border-radius: 999px; margin-top: 1px; flex-shrink: 0;
  border: 1.5px solid var(--credit-400); color: var(--credit-400);
  display: flex; align-items: center; justify-content: center;
  transition: background-color var(--ease-dur) var(--ease-out),
              color var(--ease-dur) var(--ease-out),
              box-shadow var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .benefit-row:hover .benefit-check {
    background: var(--credit-500); color: #07130C;
    box-shadow: 0 0 18px -2px rgba(34,197,94,0.75);
  }
}
@media (max-width: 640px) {
  .benefit-row { gap: 13px; padding: 18px 0; }
}
</style>
