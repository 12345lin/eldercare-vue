<script setup>
import { ref, computed, onMounted } from 'vue'
import { getPointsApi, listPointRecordsApi } from '@/api/member.js'

const points = ref(0)
const records = ref([])
const loading = ref(false)
const finished = ref(false)
const pageNum = ref(1)
const pageSize = 10
const totalCount = ref(0)

// 等级规则：阶梯制
const LEVELS = [
  { name: '青铜会员', min: 0, icon: '🥉' },
  { name: '白银会员', min: 1000, icon: '🥈' },
  { name: '黄金会员', min: 3000, icon: '🥇' },
  { name: '钻石会员', min: 6000, icon: '💎' }
]

// 当前等级 & 下一等级（computed：积分变化自动更新）
const levelInfo = computed(() => {
  let cur = LEVELS[0]
  let next = LEVELS[1] || null
  for (let i = 0; i < LEVELS.length; i++) {
    if (points.value >= LEVELS[i].min) {
      cur = LEVELS[i]
      next = LEVELS[i + 1] || null
    }
  }
  return { cur, next }
})

// 升级进度（0-100）
const progress = computed(() => {
  if (!levelInfo.value.next) return 100
  const span = levelInfo.value.next.min - levelInfo.value.cur.min
  const got = points.value - levelInfo.value.cur.min
  return Math.min(100, Math.max(0, Math.round((got / span) * 100)))
})

// 类型 → 图标/文案
const TYPE_MAP = {
  REGISTER:        { icon: '🎁', label: '注册奖励' },
  ACTIVITY_CHECKIN: { icon: '📍', label: '活动签到' },
  ASSESSMENT:      { icon: '📝', label: '健康评测' },
  APPOINTMENT:     { icon: '🏥', label: '体检预约' },
  ADJUST:          { icon: '⚙️', label: '积分调整' },
  CANCEL:          { icon: '↩️', label: '取消退回' }
}

function typeInfo(t) {
  return TYPE_MAP[t] || { icon: '🪙', label: '积分变动' }
}

onMounted(() => {
  loadFirstPage()
})

// ===== 按钮式分页 =====
async function loadFirstPage() {
  records.value = []
  pageNum.value = 1
  loading.value = true
  try {
    const pts = await getPointsApi()
    points.value = pts ?? 0
    const res = await listPointRecordsApi({ pageNum: 1, pageSize })
    records.value = res.list || []
    totalCount.value = res.total ?? records.value.length
    finished.value = (res.list || []).length < pageSize
  } catch (e) {
    console.error(e)
    finished.value = true
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loading.value || finished.value) return
  loading.value = true
  const nextPage = pageNum.value + 1
  try {
    const res = await listPointRecordsApi({ pageNum: nextPage, pageSize })
    const list = res.list || []
    records.value = records.value.concat(list)
    totalCount.value = res.total ?? totalCount.value
    finished.value = list.length < pageSize
    pageNum.value = nextPage
  } catch (e) {
    console.error(e)
    finished.value = true
  } finally {
    loading.value = false
  }
}

// 时间格式化
function fmtTime(t) {
  if (!t) return ''
  return t.slice(0, 16).replace('T', ' ')
}
</script>

<template>
  <div class="points-page">
    <van-nav-bar title="我的积分" left-arrow @click-left="$router.back()" />

    <!-- 顶部积分卡 -->
    <div class="points-card">
      <div class="pc-glow"></div>
      <div class="pc-top">
        <span class="pc-emoji">{{ levelInfo.cur.icon }}</span>
        <span class="pc-level">{{ levelInfo.cur.name }}</span>
      </div>
      <div class="pc-num">{{ points }}</div>
      <div class="pc-label">当前积分</div>

      <!-- 升级进度条 -->
      <div class="pc-progress">
        <div class="pc-progress-bar">
          <div class="pc-progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <div class="pc-progress-text">
          <template v-if="levelInfo.next">
            <span>距 {{ levelInfo.next.name }} 还差 {{ levelInfo.next.min - points }} 积分</span>
          </template>
          <template v-else>
            <span>已达最高等级 🎉</span>
          </template>
          <span class="pc-progress-pct">{{ progress }}%</span>
        </div>
      </div>
    </div>

    <!-- 积分玩法说明 -->
    <div class="info-card">
      <div class="info-title">积分怎么赚 & 怎么花</div>
      <div class="info-grid">
        <div class="info-item" @click="$router.push('/home/assess')">
          <span class="ii-icon">📝</span>
          <span class="ii-title">完成健康评测</span>
          <span class="ii-desc">记录健康、赚积分</span>
        </div>
        <div class="info-item" @click="$router.push('/home/activities')">
          <span class="ii-icon">📍</span>
          <span class="ii-title">活动签到</span>
          <span class="ii-desc">参加活动并签到</span>
        </div>
        <div class="info-item" @click="$router.push('/home/profile')">
          <span class="ii-icon">🎁</span>
          <span class="ii-title">注册即得</span>
          <span class="ii-desc">新用户注册奖励</span>
        </div>
        <div class="info-item" @click="$router.push('/home/appoint')">
          <span class="ii-icon">🏥</span>
          <span class="ii-title">预约体检抵扣</span>
          <span class="ii-desc">积分当钱花</span>
        </div>
      </div>
    </div>

    <!-- 积分明细 -->
    <div class="rec-head" v-if="records.length">
      <span>积分明细</span>
      <span class="rec-count">共 {{ totalCount }} 条</span>
    </div>
    <van-empty v-if="finished && records.length === 0"
      description="暂无积分记录，做评测、参加活动都能赚积分哦" />

    <div class="rec-card" v-for="r in records" :key="r.id">
      <div class="rec-icon" :style="{ background: r.amount > 0 ? '#f3e6cf' : '#f5ece4' }">
        {{ typeInfo(r.type).icon }}
      </div>
      <div class="rec-main">
        <div class="rec-title-line">
          <span class="rec-type">{{ r.reason || typeInfo(r.type).label }}</span>
          <span class="rec-amount" :class="r.amount > 0 ? 'plus' : 'minus'">
            {{ r.amount > 0 ? '+' : '' }}{{ r.amount }}
          </span>
        </div>
        <div class="rec-sub-line">
          <span class="rec-time">{{ fmtTime(r.createTime) }}</span>
          <span class="rec-balance" v-if="r.balance != null">余额 {{ r.balance }}</span>
        </div>
      </div>
    </div>

    <!-- 底部：展示更多 / 没有更多了 -->
    <div class="list-footer" v-if="records.length">
      <van-button v-if="!finished" plain type="primary" round block
        :loading="loading" loading-text="加载中..." @click="loadMore">
        展示更多
      </van-button>
      <div v-else class="no-more">— 没有更多了 —</div>
    </div>
  </div>
</template>

<style scoped>
.points-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }

/* 顶部积分卡 */
.points-card {
  margin: 12px; border-radius: 20px; padding: 22px 20px 18px; color: #fff;
  background: linear-gradient(135deg, #2d2a26, #4a443c); position: relative; overflow: hidden;
}
.pc-glow {
  position: absolute; right: -40px; top: -50px; width: 200px; height: 200px;
  background: radial-gradient(circle, rgba(200,168,107,.35), transparent 60%); border-radius: 50%;
}
.pc-top { display: flex; align-items: center; gap: 8px; position: relative; z-index: 2; }
.pc-emoji { font-size: 20px; }
.pc-level { font-size: 13px; background: rgba(200,168,107,.25); color: #e8d9b5; padding: 3px 12px; border-radius: 20px; }
.pc-num { font-size: 46px; font-weight: 700; margin-top: 12px; position: relative; z-index: 2; }
.pc-label { font-size: 13px; color: rgba(255,255,255,.6); margin-top: 2px; position: relative; z-index: 2; }
.pc-progress { margin-top: 18px; position: relative; z-index: 2; }
.pc-progress-bar { height: 8px; background: rgba(255,255,255,.15); border-radius: 10px; overflow: hidden; }
.pc-progress-fill {
  height: 100%; border-radius: 10px;
  background: linear-gradient(90deg, #c8a86b, #e5cd9c); transition: width .5s;
}
.pc-progress-text { display: flex; justify-content: space-between; font-size: 11px; color: rgba(255,255,255,.65); margin-top: 6px; }

/* 玩法说明 */
.info-card { margin: 12px; background: #fff; border-radius: 16px; padding: 14px; box-shadow: 0 6px 20px rgba(160,130,80,.08); }
.info-title { font-size: 15px; font-weight: 600; color: #2d2a26; margin-bottom: 12px; }
.info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.info-item { text-align: center; padding: 10px 4px; border-radius: 12px; background: #faf6ee; cursor: pointer; transition: all .2s; }
.info-item:active { transform: scale(.96); background: #f3e6cf; }
.ii-icon { display: block; font-size: 22px; }
.ii-title { display: block; font-size: 12px; color: #4a443c; margin-top: 6px; font-weight: 600; }
.ii-desc { display: block; font-size: 10px; color: #a89e8c; margin-top: 2px; }

/* 积分明细 */
.rec-head { display: flex; justify-content: space-between; padding: 6px 16px 8px; }
.rec-head span { font-size: 15px; font-weight: 600; color: #2d2a26; }
.rec-count { font-size: 12px; color: #a89e8c; font-weight: 400; }
.rec-card {
  background: #fff; margin: 0 12px 10px; border-radius: 14px; padding: 12px 14px;
  display: flex; align-items: center; gap: 12px;
  box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.rec-icon {
  width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}
.rec-main { flex: 1; min-width: 0; }
.rec-title-line { display: flex; justify-content: space-between; align-items: baseline; }
.rec-type { font-size: 14px; color: #2d2a26; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rec-amount { font-size: 16px; font-weight: 700; }
.rec-amount.plus { color: #b08d4f; }
.rec-amount.minus { color: #b07a5a; }
.rec-sub-line { display: flex; justify-content: space-between; margin-top: 4px; }
.rec-time { font-size: 11px; color: #a89e8c; }
.rec-balance { font-size: 11px; color: #c0b6a0; }

.list-footer { padding: 4px 24px 20px; }
.no-more { text-align: center; color: #a89e8c; font-size: 12px; padding: 8px 0; }
</style>
