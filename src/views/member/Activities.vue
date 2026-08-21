<script setup>
import { ref, onMounted } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import { listActivitiesApi, getActivityApi, registerActivityApi, cancelRegisterActivityApi, listMyActivitiesApi, checkInActivityApi } from '@/api/member.js'

const activeTab = ref('all') // all / my
const activities = ref([])
const myActivities = ref([])
// 防连点：报名/取消/签到进行中
const acting = ref(false)
// 详情
const showDetail = ref(false)
const detailLoading = ref(false)
const currentAct = ref(null)

onMounted(() => {
  loadActivities()
  loadMy()
})

async function loadActivities() {
  try {
    const res = await listActivitiesApi()
    activities.value = res || []
  } catch (e) {
    console.error(e)
  }
}

async function loadMy() {
  try {
    const res = await listMyActivitiesApi()
    myActivities.value = res || []
  } catch (e) {
    console.error(e)
  }
}

// ---- 活动详情 ----
async function openDetail(id) {
  showDetail.value = true
  detailLoading.value = true
  currentAct.value = null
  try {
    const res = await getActivityApi(id)
    currentAct.value = res
  } catch (e) {
    console.error(e)
    showToast('活动加载失败')
  } finally {
    detailLoading.value = false
  }
}

// ---- 报名 / 取消 ----
async function handleRegister(id) {
  if (acting.value) return
  acting.value = true
  try {
    await registerActivityApi(id)
    // 本地立即更新状态，标签马上变「已报名」
    const target = activities.value.find(a => a.id === id)
    if (target) {
      target.registered = true
      target.currentParticipants = (target.currentParticipants || 0) + 1
    }
    if (currentAct.value?.id === id) currentAct.value.registered = true
    showToast('报名成功 🎉')
    loadActivities()
    loadMy()
  } catch (e) {
    console.error(e)
    showToast(e?.message || '报名失败，请重试')
  } finally {
    acting.value = false
  }
}

async function handleCancelReg(id) {
  if (acting.value) return
  try {
    await showConfirmDialog({ title: '取消报名', message: '确定要取消报名吗？取消后名额将释放。' })
  } catch (e) {
    return
  }
  acting.value = true
  try {
    await cancelRegisterActivityApi(id)
    // 本地立即更新状态
    const target = activities.value.find(a => a.id === id)
    if (target) {
      target.registered = false
      target.currentParticipants = Math.max(0, (target.currentParticipants || 1) - 1)
    }
    if (currentAct.value?.id === id) currentAct.value.registered = false
    showToast('已取消报名')
    loadActivities()
    loadMy()
  } catch (e) {
    console.error(e)
    showToast(e?.message || '取消失败，请重试')
  } finally {
    acting.value = false
  }
}

// ---- 签到 ----
async function handleCheckIn(activityId) {
  if (acting.value) return
  acting.value = true
  try {
    await checkInActivityApi(activityId)
    showToast('签到成功，+50 积分 🎉')
    loadMy()
    if (currentAct.value?.id === activityId) openDetail(activityId)
  } catch (e) {
    console.error(e)
  } finally {
    acting.value = false
  }
}

// ---- 格式化 ----
function fmtDate(t) {
  if (!t) return ''
  return t.slice(0, 10)
}
function fmtTimeRange(start, end) {
  if (!start) return ''
  const s = `${start.slice(5, 10)} ${start.slice(11, 16)}`
  return end ? `${s} - ${end.slice(11, 16)}` : s
}

// 活动状态
function statusInfo(st) {
  const map = {
    REGISTRATING: { text: '报名中', cls: 'st-reg' },
    IN_PROGRESS: { text: '进行中', cls: 'st-run' },
    ENDED: { text: '已结束', cls: 'st-end' },
    DRAFT: { text: '未开始', cls: 'st-pend' }
  }
  return map[st] || { text: st, cls: 'st-pend' }
}

function canRegister(act) {
  return act?.status === 'REGISTRATING' && !act?.registered
}
function canCheckIn(act) {
  return act?.status === 'IN_PROGRESS' && act?.checkInStatus === 'NOT_CHECKED_IN'
}
function hasCheckedIn(act) {
  return act?.checkInStatus === 'CHECKED_IN'
}

// 剩余名额率
function remainText(act) {
  const remain = (act.maxParticipants || 0) - (act.currentParticipants || 0)
  return remain > 0 ? `剩 ${remain} 个名额` : '已报满'
}
</script>

<template>
  <div class="acts-page">
    <van-nav-bar title="社区活动" left-arrow @click-left="$router.back()">
      <template #right>
        <span class="nav-refresh" @click="loadActivities(); loadMy()">刷新</span>
      </template>
    </van-nav-bar>

    <!-- 顶部介绍 + Tab -->
    <div class="intro-card">
      <div class="intro-text">
        <div class="intro-title">🎉 社区活动</div>
        <div class="intro-desc">参加活动、交朋友、签到还能赚积分</div>
      </div>
    </div>

    <van-tabs v-model:active="activeTab" color="#b08d4f" title-active-color="#b08d4f" class="tabs">
      <van-tab title="全部活动" name="all"></van-tab>
      <van-tab title="我的活动" name="my"></van-tab>
    </van-tabs>

    <!-- 全部活动 -->
    <div v-show="activeTab === 'all'" class="col">
      <van-empty v-if="activities.length === 0" description="暂无活动，敬请期待" />
      <div class="act-card" v-for="a in activities" :key="a.id" @click="openDetail(a.id)">
        <div class="act-top">
          <span class="act-title">{{ a.title }}</span>
          <span :class="['act-status', statusInfo(a.status).cls]">{{ statusInfo(a.status).text }}</span>
        </div>
        <div class="act-row"><span class="ai">📅</span>{{ fmtTimeRange(a.activityStart, a.activityEnd) }}</div>
        <div class="act-row"><span class="ai">👥</span>{{ a.currentParticipants || 0 }}/{{ a.maxParticipants }} 人 · {{ remainText(a) }}</div>
        <div class="act-bottom">
          <van-tag v-if="a.registered" round color="#e3ecd9" text-color="#4a8f5a">✓ 已报名</van-tag>
          <van-tag v-else-if="a.status === 'REGISTRATING'" round color="#f3e6cf" text-color="#8a6d3b">可报名</van-tag>
          <span class="act-arrow">详情 ›</span>
        </div>
      </div>
    </div>

    <!-- 我的活动 -->
    <div v-show="activeTab === 'my'" class="col">
      <van-empty v-if="myActivities.length === 0" description="还没有报名活动，去选一个吧" />
      <div class="act-card" v-for="a in myActivities" :key="a.registrationId" @click="openDetail(a.activityId)">
        <div class="act-top">
          <span class="act-title">{{ a.title }}</span>
          <span :class="['act-status', statusInfo(a.status).cls]">{{ statusInfo(a.status).text }}</span>
        </div>
        <div class="act-row"><span class="ai">📅</span>{{ fmtTimeRange(a.activityStart, a.activityEnd) }}</div>
        <div class="act-bottom">
          <van-tag v-if="hasCheckedIn(a)" round color="#e3ecd9" text-color="#4a8f5a">✓ 已签到</van-tag>
          <van-tag v-else-if="canCheckIn(a)" round color="#f3e6cf" text-color="#8a6d3b">未签到</van-tag>
          <van-button size="small" type="primary" round
            v-if="canCheckIn(a)" @click.stop="handleCheckIn(a.activityId)">
            签到 +50
          </van-button>
          <span class="act-arrow" v-else>详情 ›</span>
        </div>
      </div>
    </div>

    <!-- 活动详情弹窗 -->
    <van-popup v-model:show="showDetail" position="bottom" round :style="{ maxHeight: '80%' }">
      <div class="detail-panel" v-if="currentAct">
        <div class="detail-head">
          <div class="detail-title">{{ currentAct.title }}</div>
          <span :class="['act-status', statusInfo(currentAct.status).cls]">{{ statusInfo(currentAct.status).text }}</span>
        </div>
        <van-loading v-if="detailLoading" style="text-align:center;padding:30px">加载中...</van-loading>
        <div v-else>
          <div class="detail-meta">
            <div class="dm"><span class="ai">📅</span> {{ fmtTimeRange(currentAct.activityStart, currentAct.activityEnd) }}</div>
            <div class="dm"><span class="ai">👥</span> 已报名 {{ currentAct.currentParticipants || 0 }} / {{ currentAct.maxParticipants }} 人</div>
            <div class="dm" v-if="currentAct.content"><span class="ai">📝</span> 活动详情</div>
          </div>
          <div class="detail-content" v-if="currentAct.content">{{ currentAct.content }}</div>

          <div class="detail-actions">
            <!-- 已报名：可签到(进行中) 或 取消报名 -->
            <template v-if="currentAct.registered">
              <van-button v-if="canCheckIn(currentAct)" type="primary" block round @click="handleCheckIn(currentAct.id)">
                签到 +50 积分
              </van-button>
              <van-button v-else-if="currentAct.status === 'REGISTRATING'" plain type="danger" block round
                @click="handleCancelReg(currentAct.id)">
                取消报名
              </van-button>
              <van-button v-else plain type="default" block round disabled>已报名</van-button>
            </template>
            <!-- 未报名：可报名 -->
            <template v-else>
              <van-button v-if="canRegister(currentAct)" type="primary" block round
                :disabled="currentAct.currentParticipants >= currentAct.maxParticipants"
                @click="handleRegister(currentAct.id)">
                立即报名
              </van-button>
              <van-button v-else plain type="default" block round disabled>暂不可报名</van-button>
            </template>
          </div>
        </div>
        <van-button plain block round style="margin:8px 16px 16px" @click="showDetail = false">关闭</van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.acts-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }
.nav-refresh { color: #b08d4f; font-size: 13px; }

.intro-card {
  margin: 12px; border-radius: 16px; padding: 16px;
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff;
}
.intro-title { font-size: 17px; font-weight: 700; }
.intro-desc { font-size: 12px; color: rgba(255,255,255,.65); margin-top: 5px; }

.tabs { background: #fff; }
.col { padding: 12px; }

/* 活动卡片 */
.act-card {
  background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 10px; cursor: pointer;
  box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.act-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.act-title { font-size: 15px; font-weight: 700; color: #2d2a26; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.act-status { font-size: 11px; padding: 3px 10px; border-radius: 20px; font-weight: 600; flex-shrink: 0; }
.st-reg { background: #f3e6cf; color: #8a6d3b; }
.st-run { background: #e3ecd9; color: #4a8f5a; }
.st-end { background: #e8e8e3; color: #6b6355; }
.st-pend { background: #f0ece4; color: #8a8170; }
.act-row { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 13px; color: #6b6355; }
.ai { font-size: 14px; }
.act-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.act-arrow { color: #b08d4f; font-size: 13px; font-weight: 600; }

/* 详情 */
.detail-panel { padding: 16px 0 8px; }
.detail-head { display: flex; justify-content: space-between; align-items: center; padding: 0 16px 10px; }
.detail-title { font-size: 17px; font-weight: 700; color: #2d2a26; flex: 1; }
.detail-meta { padding: 0 16px; }
.dm { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 13px; color: #4a443c; }
.detail-content { margin: 12px 16px 0; background: #faf6ee; border-radius: 12px; padding: 12px; font-size: 13px; color: #4a443c; line-height: 1.7; white-space: pre-wrap; }
.detail-actions { padding: 16px 16px 4px; }
</style>
