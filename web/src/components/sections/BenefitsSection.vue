<template>
  <section id="benefits" class="section section--dark">
    <div class="wrap" style="position:relative;">
      <div v-reveal class="eyebrow eyebrow--dark"><span class="eyebrow__num">§04</span>ประโยชน์ที่ได้รับ</div>
      <h2 v-reveal="1" class="section-title">ผลลัพธ์ที่องค์กรจะได้รับ</h2>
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
  { title: 'ลดความซ้ำซ้อนของข้อมูล', desc: 'เพิ่มความถูกต้องในการบันทึกและติดตามรายการรับ-จ่ายเงิน' },
  { title: 'ลดความเสี่ยงจากการลืมชำระหรือลืมเรียกเก็บเงิน', desc: 'ด้วยระบบแจ้งเตือนล่วงหน้าก่อนถึงกำหนด ป้องกัน Downtime และรายได้สูญหาย' },
  { title: 'ติดตามสถานะทางการเงินได้แบบเรียลไทม์', desc: 'ผ่านหน้า Dashboard สนับสนุนการตัดสินใจของผู้บริหาร' },
  { title: 'จัดเก็บเอกสารสำคัญเป็นระบบ', desc: 'ใบแจ้งหนี้ ใบเสร็จ และหลักฐานการชำระเงิน ค้นหาและตรวจสอบย้อนหลังได้สะดวกด้วย Audit Trail' },
  { title: 'เพิ่มความปลอดภัยของข้อมูล', desc: 'กำหนดสิทธิ์ผู้ใช้งานตามบทบาท (RBAC) และยืนยันตัวตนผ่าน Google Workspace' }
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
