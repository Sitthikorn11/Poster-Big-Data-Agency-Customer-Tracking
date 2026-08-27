<template>
  <section id="architecture" class="section section--light">
    <div class="wrap">
      <div v-reveal class="eyebrow eyebrow--light"><span class="eyebrow__num">§03</span>โครงสร้างระบบ</div>
      <h2 v-reveal class="section-title">เทคโนโลยีและฟังก์ชันหลักของระบบ</h2>
      <p v-reveal="1" class="kicker" style="font-size:16px;margin-bottom:44px;">พัฒนาด้วยสถาปัตยกรรมที่ทันสมัย รองรับการขยายระบบและการใช้งานจริงในองค์กร</p>

      <div v-reveal class="subhead">เทคโนโลยีที่ใช้พัฒนา</div>
      <div class="grid g5 tech-grid">
        <div v-for="(t, i) in techStack" :key="t.role" v-reveal="i" v-tilt class="card tech-card">
          <span class="icon-tile tile-logo tech-card__tile"><TechLogo :name="t.logo" :size="30" /></span>
          <div class="tech-card__role">{{ t.role }}</div>
          <div class="tech-card__name">{{ t.name }}</div>
        </div>
      </div>

      <div v-reveal class="subhead">โมดูลหลักของระบบ</div>
      <div class="grid g2 feature-featured">
        <div v-for="(f, i) in featuredModules" :key="f.title" v-reveal="i" v-tilt class="card feature-card" :class="`feature-card--${f.tone}`">
          <span :class="`icon-tile tile-${f.tone}`" style="width:54px;height:54px;"><TheIcon :name="f.icon" :size="24" /></span>
          <div class="h3t feature-card__title">{{ f.title }}</div>
          <div class="p-sub">{{ f.desc }}</div>
        </div>
      </div>
      <div class="grid g4 feature-compact">
        <div v-for="(f, i) in compactModules" :key="f.title" v-reveal="i" class="feature-compact-item">
          <span :class="`icon-tile tile-inline tile-${f.tone}`"><TheIcon :name="f.icon" :size="17" /></span>
          <div class="feature-compact-item__title">{{ f.title }}</div>
        </div>
      </div>

      <div v-reveal class="subhead">ลำดับการทำงานของระบบ</div>
      <FlowDiagram class="flow-block" />

      <div v-reveal class="subhead">แผนผังโครงสร้างระบบ</div>
      <div class="grid g2 diagram-grid">
        <figure v-for="(d, i) in diagrams" :key="d.src" v-reveal="i" class="card diagram-card">
          <img :src="d.src" :alt="d.caption" loading="lazy" />
          <figcaption class="diagram-caption">{{ d.caption }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'
import TechLogo from '../TechLogo.vue'
import FlowDiagram from '../FlowDiagram.vue'

const techStack = [
  { role: 'Frontend', name: 'Vue.js 3', logo: 'vue' },
  { role: 'Backend', name: 'Laravel (PHP)', logo: 'laravel' },
  { role: 'Database', name: 'PostgreSQL', logo: 'postgresql' },
  { role: 'Deployment', name: 'Docker & Docker Compose', logo: 'docker' },
  { role: 'Authentication', name: 'Google OAuth / Workspace', logo: 'google' }
]

const featuredModules = [
  { icon: 'invoice', tone: 'credit', title: 'การเรียกเก็บเงินจากลูกค้า', desc: 'Billing, รอบเรียกเก็บเงิน, ใบแจ้งหนี้ และใบเสร็จรับเงิน — ฝั่ง "รายรับ" ของระบบ' },
  { icon: 'billing', tone: 'debit', title: 'ค่าใช้จ่ายของบริษัท', desc: 'Platform/ผู้ให้บริการภายนอก บัญชีบริการ รอบชำระเงิน และหลักฐานการชำระเงิน — ฝั่ง "รายจ่าย" ของระบบ' }
]

const compactModules = [
  { icon: 'shield', tone: 'blue', title: 'ผู้ใช้งานและสิทธิ์การเข้าถึง' },
  { icon: 'users', tone: 'blue', title: 'ข้อมูลลูกค้าและ Application' },
  { icon: 'bell', tone: 'blue', title: 'แจ้งเตือนอัตโนมัติ' },
  { icon: 'dashboard', tone: 'blue', title: 'Dashboard & Audit Trail' }
]

const diagrams = [
  { src: '/images/payment-system-structure.png', caption: 'การเชื่อมโยงโครงสร้างของระบบติดตามการชำระเงินของลูกค้าและการชำระเงินบริการต่าง ๆ ของบริษัท' },
  { src: '/images/billing-payment-data-flow.png', caption: 'แผนผังโครงสร้างข้อมูลฝั่งรายรับและรายจ่ายของระบบ' }
]
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--ink); margin-bottom: 14px; max-width: 680px; }
.subhead {
  font-size: 13px; font-weight: 700; color: var(--blue-600);
  text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 16px;
}
.tech-grid { margin-bottom: 60px; }

.tech-card { text-align: center; padding: 22px 14px; }
.tech-card__tile { width: 56px; height: 56px; margin: 0 auto 14px; }
.tech-card__role {
  font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--ink-mute);
  text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px;
}
.tech-card__name { font-size: 14.5px; font-weight: 700; }

.feature-featured { margin-bottom: 16px; }
.feature-card { position: relative; padding-left: 34px; overflow: hidden; }
.feature-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
.feature-card--credit::before { background: var(--credit-500); }
.feature-card--debit::before { background: var(--debit-500); }
.feature-card__title { font-size: 18.5px; }

.feature-compact { margin-bottom: 68px; }
.feature-compact-item {
  display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  transition: border-color var(--ease-dur) var(--ease-out),
              background-color var(--ease-dur) var(--ease-out),
              transform var(--ease-dur) var(--ease-out);
}
.feature-compact-item:hover {
  border-color: var(--border-strong); background: var(--surface-alt);
  transform: translateY(-3px);
}
.feature-compact-item__title { font-size: 14px; font-weight: 600; color: var(--ink); }

.flow-block { margin-bottom: 68px; }

.diagram-grid { margin-top: 0; }
.diagram-card { padding: 14px; display: flex; flex-direction: column; gap: 12px; margin: 0; }
.diagram-card img {
  width: 100%; height: auto; display: block; border-radius: 12px;
  border: 1px solid var(--border); background: #fff;
}
.diagram-caption { font-size: 13.5px; color: var(--ink-mute); text-align: center; padding: 0 6px; }
</style>
