<template>
  <section id="team" class="section section--muted team-section">
    <div class="wrap">
      <div v-reveal class="eyebrow eyebrow--light"><span class="eyebrow__num">§06</span>แนะนำผู้จัดทำระบบ</div>
      <h2 v-reveal="1" class="section-title">ทีมงานและผู้สนับสนุนโครงงาน</h2>
      <div class="grid g3">
        <div v-for="(m, i) in team" :key="m.role" v-reveal="i" v-tilt class="card team-card">
          <span class="team-avatar"><TheIcon :name="m.icon" :size="28" /></span>
          <div class="team-card__role">{{ m.role }}</div>
          <div class="h3t team-card__name">{{ m.name }}</div>
          <div class="p-sub" v-html="m.sub"></div>
        </div>
      </div>
      <p v-reveal="1" class="team-note">โครงงานนี้เป็นส่วนหนึ่งของการศึกษาตามหลักสูตรวิศวกรรมศาสตรบัณฑิต ปีการศึกษา 2569</p>
    </div>
  </section>
</template>

<script setup>
import TheIcon from '../TheIcon.vue'

const team = [
  {
    role: 'ผู้พัฒนา', icon: 'user',
    name: 'นายสิทธิกร จอมเมืองกาศ',
    sub: 'รหัสนิสิต 66022219<br>สาขาวิศวกรรมคอมพิวเตอร์<br>คณะเทคโนโลยีสารสนเทศและการสื่อสาร<br>มหาวิทยาลัยพะเยา'
  },
  {
    role: 'อาจารย์ที่ปรึกษาโครงงาน', icon: 'cap',
    name: 'ผศ.ดร. พรเทพ โรจนวสุ',
    sub: 'มหาวิทยาลัยพะเยา'
  },
  {
    role: 'หน่วยงานที่ให้โอกาสจัดทำโครงงาน', icon: 'building',
    name: 'บริษัท บิ๊กดาต้า เอเจนซี่ จำกัด',
    sub: 'ผู้สนับสนุนพื้นที่และโจทย์ของโครงงาน'
  }
]
</script>

<style scoped>
.section-title { font-size: clamp(24px, 3vw, 34px); color: var(--ink); margin-bottom: 44px; max-width: 640px; }

.team-card { text-align: center; padding: 32px 22px; }
.team-avatar {
  width: 64px; height: 64px; border-radius: 999px;
  background: rgba(124,108,255,0.14); color: var(--blue-400);
  display: flex; align-items: center; justify-content: center; margin: 0 auto 18px;
  transition: background-color var(--ease-dur) var(--ease-out),
              box-shadow var(--ease-dur) var(--ease-out);
}
@media (hover: hover) {
  .team-card:hover .team-avatar {
    background: rgba(124,108,255,0.26);
    box-shadow: 0 0 28px -6px var(--glow-violet);
  }
}
@media (max-width: 640px) {
  .team-card { padding: 24px 18px; }
  .team-avatar { width: 54px; height: 54px; margin-bottom: 14px; }
}

.team-card__role {
  font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
  color: var(--blue-600); margin-bottom: 8px;
}
.team-card__name { margin-bottom: 4px; }

.team-note { text-align: center; font-size: 14px; color: var(--ink-mute); margin-top: 36px; }

/* Last block on the page now that the footer is gone, so it owns the bottom
   clearance the footer used to: the home indicator, and — under 980px, where
   the .fab pill is on screen — room for that pill to clear the last line. */
.team-section { padding-bottom: calc(104px + env(safe-area-inset-bottom)); }
@media (max-width: 768px) {
  .team-section { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
}
</style>
