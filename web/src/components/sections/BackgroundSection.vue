<template>
  <section id="background" class="section section--light">
    <div class="wrap">
      <div class="grid g2 bg-split">
        <div>
          <div v-reveal class="eyebrow eyebrow--light"><span class="eyebrow__num">§01</span>ที่มาและความสำคัญ</div>
          <h2 v-reveal="1" class="section-title">ต้นทุนกระจัดกระจาย ตามรายได้ไม่ทัน</h2>
          <p v-reveal="2" class="kicker body-p">
            ธุรกิจด้านไอที/ซอฟต์แวร์ต้องพึ่งพาบริการภายนอกหลายรายการ เช่น คลาวด์ พื้นที่จัดเก็บข้อมูล
            และบริการจดทะเบียนโดเมน เพื่อส่งมอบบริการให้ลูกค้า
          </p>
          <p v-reveal="3" class="kicker body-p">
            เมื่อธุรกิจขยายตัวและลูกค้าเพิ่มขึ้น ข้อมูลทางการเงินมักกระจัดกระจายและแยกเก็บหลายที่
            ทำให้ประเมินต้นทุนจริงได้ยาก ระบบนี้จึงเกิดขึ้นเพื่อเชื่อมโยงข้อมูลต้นทุนกับรายได้อย่างเป็นระบบ
            พร้อมระบบแจ้งเตือนอัตโนมัติที่ป้องกันการผิดนัดชำระหรือลืมเรียกเก็บเงิน
          </p>
        </div>
        <div class="problem-list">
          <div v-for="(p, i) in problems" :key="p.title" v-reveal="i" v-tilt class="card problem-card">
            <span :class="`icon-tile tile-inline tile-${p.tone}`"><TheIcon :name="p.icon" /></span>
            <div>
              <div class="h3t problem-card__title">{{ p.title }}</div>
              <div class="p-sub">{{ p.desc }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'

const problems = [
  { icon: 'alert', tone: 'debit', title: 'ลืมชำระค่าบริการต้นทาง', desc: 'ระบบของลูกค้าใช้งานไม่ได้ (Downtime) เพราะบริการต้นทางถูกระงับ' },
  { icon: 'clock', tone: 'credit', title: 'ล่าช้าในการเรียกเก็บเงิน', desc: 'ติดตามรอบเรียกเก็บเงินจากลูกค้าไม่ทัน ทำให้กระแสเงินสดสะดุด' },
  { icon: 'files', tone: 'blue', title: 'เอกสารจัดเก็บไม่เป็นระเบียบ', desc: 'ใบแจ้งหนี้และใบเสร็จกระจัดกระจาย ค้นหาย้อนหลังได้ยาก' }
]
</script>

<style scoped>
.bg-split { gap: 56px; align-items: start; }
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--ink); margin-bottom: 18px; }
.body-p { font-size: 16px; line-height: 1.85; margin-bottom: 16px; }
.body-p:last-child { margin-bottom: 0; }
.problem-list { display: flex; flex-direction: column; gap: 14px; }
.problem-card { display: flex; gap: 14px; align-items: flex-start; padding: 20px; }
.problem-card__title { font-size: 15.5px; margin-bottom: 4px; }

@media (max-width: 640px) {
  /* the two columns are stacked by now — 56px of column gap would just be a
     hole between the paragraphs and the problem cards */
  .bg-split { gap: 30px; }
  .body-p { font-size: 15.5px; line-height: 1.8; }
  .problem-card { padding: 16px; gap: 12px; }
}
</style>
