import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import pinia from './stores/index.js'
import Vant from 'vant'
import 'vant/lib/index.css'

const app = createApp(App)
app.use(router)
app.use(pinia)
app.use(Vant)

// 统一 Vant 主题色（暖金高端风）
const vantTheme = {
  '--van-primary-color': '#b08d4f',
  '--van-nav-bar-background': 'linear-gradient(160deg,#2d2a26,#4a443c)',
  '--van-nav-bar-title-text-color': '#fff',
  '--van-nav-bar-icon-color': '#fff',
  '--van-tabbar-item-text-color': '#8a8170',
  '--van-tabbar-item-active-color': '#b08d4f',
}

const rootStyle = document.documentElement.style
for (const [key, val] of Object.entries(vantTheme)) {
  rootStyle.setProperty(key, val)
}

app.mount('#app')