<script setup>
import { ref, onMounted, computed } from 'vue'
import { showToast, showLoadingToast, closeToast, showConfirmDialog } from 'vant'
import { listPackagesApi, listSlotsApi, bookAppointmentApi, listMyAppointmentsApi, cancelAppointmentApi, downloadReportApi } from '@/api/member.js'

const currentView = ref('list') // list / package / slot / my
const packages = ref([])
const slots = ref([])
const myAppointments = ref([])
const selectedPackage = ref(null)
const selectedDate = ref(defaultTomorrow())
const selectedSlot = ref(null)

// 默认预约日期 = 明天（YYYY-MM-DD）
function defaultTomorrow() {
  const d = new Date(Date.now() + 86400000)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

onMounted(() => {
  loadPackages()
  loadMyAppointments()
})

async function loadPackages() {
  try {
    const res = await listPackagesApi()
    packages.value = res || []
  } catch (e) {
    console.error(e)
  }
}

// 套餐包含项目（items 是 JSON 字符串数组）
function itemList(p) {
  if (!p?.items) return []
  if (Array.isArray(p.items)) return p.items
  try { return JSON.parse(p.items) } catch (e) { return [] }
}

async function choosePackage(p) {
  selectedPackage.value = p
  selectedDate.value = defaultTomorrow()
  selectedSlot.value = null
  await loadSlots()
  currentView.value = 'slot'
}

async function loadSlots() {
  if (!selectedDate.value) {
    showToast('请选择日期')
    return
  }
  try {
    const res = await listSlotsApi({ packageId: selectedPackage.value.id, date: selectedDate.value })
    slots.value = res || []
  } catch (e) {
    console.error(e)
  }
}

function onDateChange() {
  selectedSlot.value = null
  loadSlots()
}

function slotStatus(s) {
  if (s.status === 'FULL') return 'full'
  if (s.status === 'CLOSED') return 'closed'
  return 'ok'
}

async function book() {
  if (!selectedSlot.value) {
    showToast('请选择时段')
    return
  }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await bookAppointmentApi({ packageId: selectedPackage.value.id, slotId: selectedSlot.value.id })
    closeToast()
    showToast('预约成功 🎉')
    loadMyAppointments()
    currentView.value = 'my'
  } catch (e) {
    closeToast()
    console.error(e)
  }
}

async function loadMyAppointments() {
  try {
    const res = await listMyAppointmentsApi()
    myAppointments.value = res?.list || res || []
  } catch (e) {
    console.error(e)
  }
}

// 预约状态中文 + 颜色
function statusInfo(st) {
  const map = {
    PENDING: { text: '待确认', cls: 's-pending' },
    CONFIRMED: { text: '已确认', cls: 's-confirm' },
    CANCELED: { text: '已取消', cls: 's-cancel' },
    COMPLETED: { text: '已完成', cls: 's-done' }
  }
  return map[st] || { text: st, cls: 's-pending' }
}

async function handleCancel(id) {
  try {
    await showConfirmDialog({ title: '确认取消', message: '确定要取消该预约吗？取消后需重新预约。' })
  } catch (e) {
    return
  }
  try {
    const res = await cancelAppointmentApi(id)
    showToast('已取消')
    loadMyAppointments()
    return res
  } catch (e) {
    console.error(e)
  }
}

function canCancel(st) {
  return st === 'PENDING' || st === 'CONFIRMED'
}

// 我的预约数量
const myCount = computed(() => myAppointments.value.length)

function showReport(a) {
  downloadReportApi(a.id).then(blob => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `report_${a.id}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }).catch(err => {
    console.error(err)
    showToast(err?.message || '报告下载失败')
  })
}

// 智能返回：套餐列表用浏览器后退；其它视图回套餐列表
function goBack() {
  if (currentView.value === 'list') {
    history.back()
  } else {
    currentView.value = 'list'
  }
}
</script>

<template>
  <div class="appoint-page">
    <van-nav-bar :title="currentView === 'my' ? '我的预约' : '体检预约'" left-arrow @click-left="goBack" />

    <!-- 套餐列表页 -->
    <div v-if="currentView === 'list'">
      <!-- 介绍卡 -->
      <div class="intro-card">
        <div class="intro-icon">🏥</div>
        <div class="intro-text">
          <div class="intro-title">体检预约</div>
          <div class="intro-desc">选择体检套餐，挑选合适的日期和时段，预约后到院即可体检</div>
        </div>
      </div>

      <!-- 我的预约入口 -->
      <div class="my-entry" @click="currentView = 'my'">
        <span class="my-entry-icon">📅</span>
        <span class="my-entry-text">我的预约</span>
        <span class="my-entry-count" v-if="myCount">共 {{ myCount }} 条</span>
        <span class="my-entry-arrow">›</span>
      </div>

      <div class="sec-title">选择体检套餐</div>
      <div v-for="p in packages" :key="p.id" class="pkg-card" @click="choosePackage(p)">
        <div class="pkg-top">
          <span class="pkg-name">{{ p.name }}</span>
          <span class="pkg-price">{{ p.price }}<small> 积分</small></span>
        </div>
        <div class="pkg-people" v-if="p.suitablePeople">👥 适合：{{ p.suitablePeople }}</div>
        <div class="pkg-desc">{{ p.description }}</div>
        <div class="pkg-items" v-if="itemList(p).length">
          <span class="pkg-item" v-for="(it, i) in itemList(p)" :key="i">✓ {{ it }}</span>
        </div>
        <div class="pkg-go">立即预约 ›</div>
      </div>
      <van-empty v-if="packages.length === 0" description="暂无可用套餐" />
    </div>

    <!-- 时段选择页 -->
    <div v-if="currentView === 'slot'" class="slot-page">
      <div class="pkg-banner">
        <div class="pkg-banner-name">{{ selectedPackage?.name }}</div>
        <div class="pkg-banner-price">{{ selectedPackage?.price }} 积分</div>
      </div>

      <div class="slot-block">
        <div class="slot-label">选择日期</div>
        <van-field :model-value="selectedDate" type="date" placeholder="请选择日期"
          @change="selectedDate = $event.target.value; onDateChange()" />
      </div>

      <div class="slot-block">
        <div class="slot-label">选择时段</div>
        <div class="slots-grid">
          <div v-for="s in slots" :key="s.id"
               :class="['slot-item', slotStatus(s), { sel: selectedSlot?.id === s.id }]"
               @click="slotStatus(s) === 'ok' && (selectedSlot = s)">
            <div class="slot-time">{{ s.timeRange }}</div>
            <div class="slot-cap">
              <template v-if="slotStatus(s) === 'ok'">{{ s.currentCount }}/{{ s.maxCount }} 人</template>
              <template v-else-if="slotStatus(s) === 'full'">已满</template>
              <template v-else>已关闭</template>
            </div>
          </div>
        </div>
        <van-empty v-if="slots.length === 0" description="该日期暂无可用时段" />
      </div>

      <van-button type="primary" block round :disabled="!selectedSlot" class="book-btn" @click="book">
        确认预约{{ selectedPackage ? `（${selectedPackage.price} 积分）` : '' }}
      </van-button>
    </div>

    <!-- 我的预约页 -->
    <div v-if="currentView === 'my'" class="my-page">
      <div class="sec-title">我的预约</div>
      <van-empty v-if="myAppointments.length === 0" description="暂无预约记录，去选个套餐吧" />

      <div class="appt-card" v-for="a in myAppointments" :key="a.id">
        <div class="appt-top">
          <span class="appt-name">{{ a.packageName }}</span>
          <span :class="['appt-status', statusInfo(a.status).cls]">{{ statusInfo(a.status).text }}</span>
        </div>
        <div class="appt-row">
          <span class="appt-icon">📅</span>
          <span>{{ a.appointDate }}</span>
          <span class="appt-time">{{ a.timeRange }}</span>
        </div>
        <div class="appt-bottom">
          <van-button v-if="canCancel(a.status)" size="small" plain type="danger" round @click="handleCancel(a.id)">
            取消预约
          </van-button>
          <van-button v-if="a.reportUrl" size="small" type="primary" round @click="showReport(a)">
            查看体检报告
          </van-button>
        </div>
      </div>

      <van-button block round plain style="margin:12px 16px" @click="currentView = 'list'">
        返回选套餐
      </van-button>
    </div>
  </div>
</template>

<style scoped>
.appoint-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }

/* 介绍卡 */
.intro-card {
  margin: 12px; border-radius: 16px; padding: 16px; display: flex; gap: 12px; align-items: center;
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff;
}
.intro-icon { font-size: 30px; }
.intro-title { font-size: 16px; font-weight: 700; }
.intro-desc { font-size: 12px; color: rgba(255,255,255,.65); margin-top: 4px; line-height: 1.5; }

/* 我的预约入口 */
.my-entry {
  margin: 0 12px; background: #fff; border-radius: 14px; padding: 14px; display: flex; align-items: center; gap: 10px;
  box-shadow: 0 4px 14px rgba(160,130,80,.07); cursor: pointer;
}
.my-entry-icon { font-size: 18px; }
.my-entry-text { font-size: 14px; font-weight: 600; color: #2d2a26; flex: 1; }
.my-entry-count { font-size: 12px; color: #a89e8c; }
.my-entry-arrow { color: #b08d4f; font-size: 16px; }

.sec-title { font-size: 15px; font-weight: 600; color: #2d2a26; padding: 16px 16px 8px; }

/* 套餐卡片 */
.pkg-card {
  background: #fff; margin: 0 12px 12px; border-radius: 14px; padding: 14px; cursor: pointer;
  box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.pkg-top { display: flex; justify-content: space-between; align-items: baseline; }
.pkg-name { font-size: 16px; font-weight: 700; color: #2d2a26; }
.pkg-price { color: #b08d4f; font-weight: 700; font-size: 17px; }
.pkg-price small { font-size: 12px; font-weight: 400; }
.pkg-people { font-size: 12px; color: #8a8170; margin-top: 6px; }
.pkg-desc { font-size: 13px; color: #6b6355; margin-top: 6px; line-height: 1.5; }
.pkg-items { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.pkg-item { font-size: 11px; color: #4a443c; background: #faf6ee; padding: 4px 10px; border-radius: 20px; }
.pkg-go { text-align: right; font-size: 13px; color: #b08d4f; font-weight: 600; margin-top: 10px; }

/* 时段选择 */
.slot-page { padding: 12px; }
.pkg-banner {
  border-radius: 14px; padding: 14px; display: flex; justify-content: space-between; align-items: center;
  background: linear-gradient(135deg, #c8a86b, #b08d4f); color: #fff; margin-bottom: 14px;
}
.pkg-banner-name { font-size: 15px; font-weight: 700; }
.pkg-banner-price { font-size: 14px; }
.slot-block { background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 12px; }
.slot-label { font-size: 13px; font-weight: 600; color: #4a443c; margin-bottom: 10px; }
.slots-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.slot-item {
  text-align: center; border-radius: 10px; padding: 10px 4px; border: 1.5px solid #f0ebe0; background: #fff;
  transition: all .15s;
}
.slot-item.ok { cursor: pointer; }
.slot-item.sel { border-color: #b08d4f; background: #faf6ee; }
.slot-item.full { opacity: .5; cursor: not-allowed; background: #f5f2eb; }
.slot-item.closed { opacity: .35; cursor: not-allowed; background: #f0ece4; }
.slot-time { font-size: 14px; font-weight: 600; color: #2d2a26; }
.slot-cap { font-size: 10px; color: #a89e8c; margin-top: 3px; }
.slot-item.sel .slot-time { color: #b08d4f; }
.book-btn { margin: 6px 0 20px; }

/* 我的预约 */
.my-page { padding: 0 12px; }
.my-page .sec-title { padding-left: 4px; }
.appt-card {
  background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 10px;
  box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.appt-top { display: flex; justify-content: space-between; align-items: center; }
.appt-name { font-size: 15px; font-weight: 700; color: #2d2a26; }
.appt-status { font-size: 11px; padding: 3px 10px; border-radius: 20px; font-weight: 600; }
.s-pending { background: #f3e6cf; color: #8a6d3b; }
.s-confirm { background: #e3ecd9; color: #4a8f5a; }
.s-cancel { background: #f0e2e0; color: #b07a5a; }
.s-done { background: #e8e8e3; color: #6b6355; }
.appt-row { display: flex; align-items: center; gap: 6px; margin-top: 12px; font-size: 14px; color: #4a443c; }
.appt-icon { font-size: 15px; }
.appt-time { color: #8a8170; }
.appt-bottom { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
</style>
