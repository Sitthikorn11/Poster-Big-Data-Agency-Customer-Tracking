<template>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-col footer-col--brand">
        <div class="footer-brand">
          <span class="footer-mark"><TheIcon name="dashboard" :size="18" /></span>
          <span class="footer-brand__text">ระบบติดตามการชำระเงินของลูกค้าและการชำระเงินบริการต่างๆ ของบริษัท</span>
        </div>
        <p class="footer-tagline">โปรเจกต์ปริญญานิพนธ์ สาขาวิศวกรรมคอมพิวเตอร์ คณะเทคโนโลยีสารสนเทศและการสื่อสาร มหาวิทยาลัยพะเยา</p>
      </div>

      <div class="footer-col">
        <div class="footer-col__title">ลิงก์ด่วน</div>
        <a href="#hero">หน้าแรก</a>
        <a href="#background">ที่มา</a>
        <a href="#architecture">โครงสร้างระบบ</a>
        <a href="#usage">การใช้งาน</a>
        <a href="#team">ผู้จัดทำ</a>
      </div>

      <div class="footer-col">
        <div class="footer-col__title">อาจารย์ที่ปรึกษา</div>
        <div class="footer-info-row">
          <TheIcon name="cap" :size="16" />
          <span>ผศ.ดร. พรเทพ โรจนวสุ<br />มหาวิทยาลัยพะเยา</span>
        </div>
      </div>

      <div class="footer-col">
        <div class="footer-col__title">หน่วยงานสนับสนุน</div>
        <div class="footer-info-row">
          <TheIcon name="building" :size="16" />
          <span>บริษัท บิ๊กดาต้า เอเจนซี่ จำกัด<br />ผู้สนับสนุนพื้นที่และโจทย์ของโครงงาน</span>
        </div>
      </div>
    </div>

    <div class="wrap">
      <div class="footer-bottom">© 2569 สงวนลิขสิทธิ์ · มหาวิทยาลัยพะเยา · จัดทำโดย นายสิทธิกร จอมเมืองกาศ (รหัสนิสิต 66022219)</div>
    </div>
  </footer>
</template>

<script setup>
import TheIcon from './TheIcon.vue'
</script>

<style scoped>
.site-footer {
  position: relative;
  background: var(--navy-950); color: var(--text-onDark-soft);
  padding: 56px 0 28px;
}
/* glowing gradient seam carrying the page theme through to the very bottom */
.site-footer::before {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px;
  background: linear-gradient(90deg, transparent, var(--blue-600) 22%, #22D3EE 50%, var(--blue-600) 78%, transparent);
  box-shadow: 0 0 24px -2px var(--glow-violet);
}

.footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 36px; padding-bottom: 40px; }
@media (max-width: 820px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .footer-grid { grid-template-columns: 1fr; } }

.footer-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.footer-mark {
  width: 34px; height: 34px; border-radius: 9px;
  background: linear-gradient(135deg, var(--blue-500), var(--blue-600));
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff;
}
.footer-brand__text { font-size: 14.5px; font-weight: 700; color: var(--text-onDark-strong); line-height: 1.4; }
.footer-tagline { font-size: 13.5px; line-height: 1.8; color: var(--text-onDark-mute); max-width: 320px; }

.footer-col__title {
  font-size: 12.5px; font-weight: 700; color: var(--text-onDark-strong);
  text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px;
}
.footer-col a {
  display: block; font-size: 13.5px; color: var(--text-onDark-mute); margin-bottom: 10px;
  transition: color var(--ease-dur) var(--ease-out), transform var(--ease-dur) var(--ease-out);
}
.footer-col a:hover { color: var(--blue-400); transform: translateX(4px); }
.footer-info-row { display: flex; gap: 10px; align-items: flex-start; font-size: 13.5px; color: var(--text-onDark-mute); line-height: 1.75; }
.footer-info-row .icon { color: var(--blue-400); margin-top: 2px; }

.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.1); padding-top: 18px;
  font-size: 12.5px; color: #94A3B8;
}
</style>
