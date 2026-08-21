<template>
  <div class="home-wrap">
    <!-- 顶部品牌栏 -->
    <header class="topbar">
      <div class="topbar-inner">
        <div class="top-left">
          <div class="avatar" v-if="avatar">
            <img :src="avatar" alt="avatar" />
          </div>
          <div class="avatar avatar-default" v-else>👤</div>
          <div class="hello-box">
            <h2 class="hello">{{ timeGreet }}，{{ realName || userStore.userInfo?.realName || '长辈' }} 长辈</h2>
            <p class="hello-sub">{{ todayText }} · 愿今天也健康、安心、有活力</p>
          </div>
        </div>
        <!-- 消息铃铛（带未读角标） -->
        <div class="bell" @click="router.push('/home/messages')">
          <van-badge :content="stats.unreadMessageCount || ''" :max="99">
            <van-icon name="bell" size="22" color="#e8d9b5" />
          </van-badge>
        </div>
      </div>
    </header>

    <!-- 主体内容 -->
    <div class="body">
      <div class="container">
        <!-- 健康数据概览卡 -->
        <div class="overview" @click="router.push('/home/health')">
          <div class="ov-item">
            <div class="ov-num">{{ stats.points ?? 0 }}</div>
            <div class="ov-label">积分</div>
          </div>
          <div class="ov-divider"></div>
          <div class="ov-item" @click.stop="router.push('/home/health')">
            <div class="ov-num">{{ stats.healthRecordCount ?? 0 }}</div>
            <div class="ov-label">健康记录</div>
          </div>
          <div class="ov-divider"></div>
          <div class="ov-item" @click.stop="router.push('/home/assess')">
            <div class="ov-num">{{ stats.assessmentCount ?? 0 }}</div>
            <div class="ov-label">评测</div>
          </div>
          <div class="ov-divider"></div>
          <div class="ov-item" @click.stop="router.push('/home/activities')">
            <div class="ov-num">{{ stats.activityCount ?? 0 }}</div>
            <div class="ov-label">活动</div>
          </div>
        </div>

        <!-- 未读消息提醒条 -->
        <div class="msg-tip" v-if="stats.unreadMessageCount > 0" @click="router.push('/home/messages')">
          <span class="mt-icon">🔔</span>
          <span class="mt-text">您有 {{ stats.unreadMessageCount }} 条未读消息</span>
          <span class="mt-arrow">查看 ›</span>
        </div>

        <!-- 功能宫格 — 纯文字 -->
        <div class="sec-title">快捷功能</div>
        <div class="card-grid">
          <div class="fun-card" v-for="f in functions" :key="f.name" @click="router.push(f.to)">
            <div class="fun-name">{{ f.name }}</div>
            <div class="fun-desc">{{ f.desc }}</div>
          </div>
        </div>

        <!-- 健康小卡片 -->
        <div class="health-banner" @click="router.push('/home/health')">
          <div>
            <p class="hb-label">我的健康</p>
            <p class="hb-desc">记录身体数据，AI 智能守护 · 点击进入</p>
          </div>
          <span class="hb-arrow">→</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user.js'
import { getProfileStatsApi, getProfileApi } from '@/api/member.js'

const router = useRouter()
const userStore = useUserStore()
const stats = ref({})
const avatar = ref('')
const realName = ref('')

onMounted(() => {
  loadStats()
  loadProfile()
})

// 拉取最新头像/姓名
async function loadProfile() {
  try {
    const res = await getProfileApi()
    if (res) {
      avatar.value = res.avatar || ''
      realName.value = res.realName || ''
    }
  } catch (e) {
    console.error(e)
  }
}

async function loadStats() {
  try {
    const res = await getProfileStatsApi()
    stats.value = res || {}
  } catch (e) {
    console.error(e)
  }
}

// 问候语
const timeGreet = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 9) return '早上好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

// 当天日期
const todayText = computed(() => {
  const d = new Date()
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${week}`
})

const functions = [
  { name: '健康记录', desc: '血压血糖体重', to: '/home/health' },
  { name: '我的积分', desc: '签到得积分', to: '/home/points' },
  { name: '健康评测', desc: '了解身体状况', to: '/home/assess' },
  { name: 'AI对话', desc: '智能健康顾问', to: '/home/chat' },
  { name: '体检预约', desc: '在线预约体检', to: '/home/appoint' },
  { name: '社区活动', desc: '活动报名签到', to: '/home/activities' },
  { name: '消息', desc: '站内消息通知', to: '/home/messages' },
  { name: '个人中心', desc: '资料密码管理', to: '/home/profile' },
]
</script>

<style scoped>
.home-wrap {
  display: flex; flex-direction: column; min-height: 100vh;
  background: #f7f4ee; font-family: 'PingFang SC','Microsoft YaHei',sans-serif;
}

.topbar {
  background: linear-gradient(160deg,#2d2a26,#4a443c);
  padding: 22px 20px 26px; color: #fff; position: relative; overflow: hidden;
}
.topbar::after {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(circle at 85% 15%, rgba(200,168,107,.28), transparent 45%);
}
.topbar-inner { position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center; }
.top-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
.avatar {
  width: 48px; height: 48px; border-radius: 50%; overflow: hidden; flex-shrink: 0;
  background: rgba(255,255,255,.12); border: 2px solid rgba(255,255,255,.2);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar-default { display: flex; align-items: center; justify-content: center; font-size: 24px; }
.hello-box { min-width: 0; }
.hello { font-size: 19px; font-weight: 700; letter-spacing: .5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hello-sub { color: rgba(255,255,255,.65); font-size: 12px; margin-top: 5px; }
.bell { padding: 6px; cursor: pointer; }

.body { flex: 1; }
.container { padding: 16px 16px 20px; }

/* 健康概览卡 */
.overview {
  display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(135deg,#c8a86b,#b08d4f); border-radius: 18px;
  padding: 18px 12px; color: #fff; box-shadow: 0 10px 26px rgba(200,168,107,.3); cursor: pointer;
}
.ov-item { flex: 1; text-align: center; cursor: pointer; }
.ov-num { font-size: 25px; font-weight: 700; }
.ov-label { font-size: 12px; opacity: .9; margin-top: 4px; }
.ov-divider { width: 1px; height: 34px; background: rgba(255,255,255,.25); }

/* 未读提醒 */
.msg-tip {
  display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 12px;
  padding: 12px 14px; margin-top: 12px; cursor: pointer; box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.mt-icon { font-size: 16px; }
.mt-text { flex: 1; font-size: 13px; color: #4a443c; font-weight: 500; }
.mt-arrow { font-size: 12px; color: #b08d4f; }

.sec-title { font-size: 15px; font-weight: 600; color: #2d2a26; padding: 16px 4px 10px; }

/* 宫格 — 纯文字卡片 */
.card-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
.fun-card {
  background: #fff; border-radius: 16px; padding: 20px 16px;
  box-shadow: 0 6px 20px rgba(160,130,80,.08); cursor: pointer; transition: all .2s;
}
.fun-card:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(160,130,80,.15); }
.fun-name { font-size: 15px; font-weight: 600; color: #2d2a26; margin-bottom: 6px; }
.fun-desc { font-size: 12px; color: #8a8170; }

.health-banner {
  margin-top: 16px; background: linear-gradient(135deg,#2d2a26,#4a443c); color: #fff;
  border-radius: 16px; padding: 20px; display: flex; align-items: center; justify-content: space-between;
  cursor: pointer;
}
.hb-label { font-size: 17px; font-weight: 600; }
.hb-desc { font-size: 12px; opacity: .8; margin-top: 6px; }
.hb-arrow { font-size: 22px; color: #c8a86b; }
</style>
