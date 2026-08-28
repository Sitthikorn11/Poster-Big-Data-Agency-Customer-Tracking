import { createApp } from 'vue'
import App from './App.vue'
import { vParallax, vReveal, vTilt } from './motion'
import './style.css'

createApp(App)
  .directive('reveal', vReveal)
  .directive('tilt', vTilt)
  .directive('parallax', vParallax)
  .mount('#app')
