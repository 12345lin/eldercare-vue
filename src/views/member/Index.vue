<template>
  <div class="home-wrap">
    <!-- 顶部品牌栏 -->
    <header class="topbar">
      <div class="topbar-inner">
        <h2 class="hello">你好，{{ userStore.userInfo?.realName || '长辈' }} 👋</h2>
        <p class="hello-sub">愿今天也健康、安心、有活力</p>
      </div>
    </header>

    <!-- 主体内容 -->
    <div class="body">
      <div class="container">
        <!-- 功能宫格 -->
        <div class="card-grid">
          <div class="fun-card" v-for="f in functions" :key="f.name" @click="router.push(f.to)">
            <div class="fun-icon" :style="{ background: f.bg }">{{ f.icon }}</div>
            <span class="fun-name">{{ f.name }}</span>
          </div>
        </div>

        <!-- 健康小卡片 -->
        <div class="health-banner" @click="router.push('/home/health')">
          <div>
            <p class="hb-label">我的健康</p>
            <p class="hb-desc">记录身体数据，AI 智能守护</p>
          </div>
          <span class="hb-arrow">→</span>
        </div>
      </div>
    </div>

    <!-- 底部导航：吸底 -->
    <van-tabbar v-model="active" active-color="#b08d4f" inactive-color="#8a8170" route :fixed="false" class="bottom-nav">
      <van-tabbar-item icon="wap-home-o" to="/home/index">首页</van-tabbar-item>
      <van-tabbar-item icon="shield-o" to="/home/health">健康</van-tabbar-item>
      <van-tabbar-item icon="chat-o" to="/home/chat">AI助手</van-tabbar-item>
      <van-tabbar-item icon="user-o" to="/home/profile">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user.js'

const router = useRouter()
const userStore = useUserStore()
const active = ref(0)

const functions = [
  { icon: '❤️', name: '健康记录', to: '/home/health', bg: 'linear-gradient(135deg,#f9d9d0,#f2b9a8)' },
  { icon: '💎', name: '我的积分', to: '/home/points', bg: 'linear-gradient(135deg,#f7ecd0,#ecd7a0)' },
  { icon: '📝', name: '健康评测', to: '/home/assess', bg: 'linear-gradient(135deg,#d8ecdf,#b7dcbd)' },
  { icon: '💬', name: 'AI对话', to: '/home/chat', bg: 'linear-gradient(135deg,#dce8f5,#bcd4ec)' },
  { icon: '🏥', name: '体检预约', to: '/home/appoint', bg: 'linear-gradient(135deg,#e3e0f6,#c9c4eb)' },
  { icon: '🎉', name: '社区活动', to: '/home/activities', bg: 'linear-gradient(135deg,#fbe3ce,#f7cfa5)' },
  { icon: '📨', name: '消息', to: '/home/messages', bg: 'linear-gradient(135deg,#f5e0e6,#ecc4cf)' },
  { icon: '👤', name: '个人中心', to: '/home/profile', bg: 'linear-gradient(135deg,#e8e8e3,#d0d0c5)' },
]
</script>

<style scoped>
.home-wrap {
  /* flex 纵向布局，保证底部导航吸底 */
  display: flex; flex-direction: column; min-height: 100vh;
  background: #f7f4ee; font-family: 'PingFang SC','Microsoft YaHei',sans-serif;
}

.topbar {
  background: linear-gradient(160deg,#2d2a26,#4a443c);
  padding: 26px 24px 30px; color: #fff; position: relative; overflow: hidden;
}
.topbar::after {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(circle at 85% 20%, rgba(200,168,107,.25), transparent 40%);
}
.topbar-inner { position: relative; z-index: 2; }
.hello { font-size: 24px; font-weight: 700; letter-spacing: 1px; }
.hello-sub { color: rgba(255,255,255,.7); font-size: 14px; margin-top: 8px; }

.body { flex: 1; }
.container { padding: 20px 16px; }
.card-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
.fun-card {
  background: #fff; border-radius: 16px; padding: 18px 8px 14px; text-align: center;
  box-shadow: 0 6px 20px rgba(160,130,80,.08); cursor: pointer; transition: all .2s;
}
.fun-card:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(160,130,80,.15); }
.fun-icon {
  width: 52px; height: 52px; margin: 0 auto 10px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 26px;
}
.fun-name { font-size: 13px; color: #4a443c; }

.health-banner {
  margin-top: 20px; background: linear-gradient(135deg,#c8a86b,#b08d4f); color: #fff;
  border-radius: 16px; padding: 20px; display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 26px rgba(200,168,107,.3); cursor: pointer;
}
.hb-label { font-size: 17px; font-weight: 600; }
.hb-desc { font-size: 13px; opacity: .85; margin-top: 6px; }
.hb-arrow { font-size: 22px; }

/* 底部导航：用 margin-top:auto 贴底 */
.bottom-nav { margin-top: auto; }
</style>