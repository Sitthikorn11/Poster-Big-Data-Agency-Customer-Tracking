# Poster – Big Data Agency: Customer Payment Tracking

เว็บไซต์นำเสนอ (landing page) สำหรับโปสเตอร์โครงการ **ระบบติดตามการชำระเงินของลูกค้า (Customer Payment Tracking)** ของ Big Data Agency

## Tech stack

- [Vue 3](https://vuejs.org/) (Composition API, SFC)
- [Vite 5](https://vitejs.dev/)

## เริ่มต้นใช้งาน

```bash
cd web
npm install
npm run dev      # เปิด dev server
npm run build    # build ไปที่ web/dist
npm run preview  # ดูผลลัพธ์ที่ build แล้ว
```

## โครงสร้างโปรเจกต์

```
web/
├── index.html
├── vite.config.js
├── public/
│   └── images/          # ไดอะแกรมและรูปประกอบ
└── src/
    ├── App.vue
    ├── main.js
    ├── motion.js        # scroll / reveal animations
    ├── style.css
    └── components/
        ├── NavBar.vue, SiteFooter.vue, CursorGlow.vue, ...
        └── sections/    # Hero, Background, Objectives, Architecture,
                         # Usage, Benefits, Stats, Team, ClosingCta
```
