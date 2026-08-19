<script setup>
import { ref, onMounted } from 'vue'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { listPackagesApi, listSlotsApi, bookAppointmentApi, listMyAppointmentsApi, cancelAppointmentApi } from '@/api/member.js'

const currentView = ref('package') // package / slot / my
const packages = ref([])
const slots = ref([])
const myAppointments = ref([])
const selectedPackage = ref(null)
const selectedDate = ref('')
const selectedSlot = ref(null)

onMounted(() => {
  loadPackages()
})

async function loadPackages() {
  try {
    const res = await listPackagesApi()
    packages.value = res || []
  } catch (e) {
    console.error(e)
  }
}

async function loadSlots(packageId, date) {
  if (!date) {
    showToast('请选择日期')
    return
  }
  try {
    const res = await listSlotsApi({ packageId, date })
    slots.value = res || []
    selectedPackage.value = packages.value.find(p => p.id === packageId)
    currentView.value = 'slot'
  } catch (e) {
    console.error(e)
  }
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
    showToast('预约成功')
    loadMyAppointments()
    currentView.value = 'my'
  } catch (e) {
    closeToast()
    console.error(e)
  }
}

async function loadMyAppointments() {
  try {
    const res = await listMyAppointmentsApi({ pageNum: 1, pageSize: 20 })
    myAppointments.value = res.list || []
  } catch (e) {
    console.error(e)
  }
}

async function handleCancel(id) {
  try {
    await cancelAppointmentApi(id)
    showToast('已取消')
    loadMyAppointments()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="appoint-page">
    <van-nav-bar :title="currentView === 'package' ? '体检预约' : currentView === 'slot' ? '选择时段' : '我的预约'" left-arrow @click-left="$router.back()" />

    <!-- 套餐列表 -->
    <div v-if="currentView === 'package'" class="list">
      <van-empty v-if="packages.length === 0" description="暂无可用套餐" />
      <van-card v-for="p in packages" :key="p.id" :title="p.name" :desc="p.description" :price="`¥${p.price}`">
        <template #tags>
          <van-tag type="primary">{{ p.suitablePeople }}</van-tag>
        </template>
        <template #footer>
          <van-space>
            <van-button size="small" @click="currentView = 'my'">我的预约</van-button>
            <van-button size="small" type="primary" @click="loadSlots(p.id, '2026-08-25')">立即预约</van-button>
          </van-space>
        </template>
      </van-card>
      <van-button block @click="currentView = 'my'" style="margin:12px">查看我的预约</van-button>
    </div>

    <!-- 时段选择 -->
    <div v-if="currentView === 'slot'" class="slot">
      <van-field v-model="selectedDate" type="date" label="预约日期" />
      <div class="slots">
        <van-empty v-if="slots.length === 0" description="该日期暂无可用时段" />
        <van-button v-for="s in slots" :key="s.id" :type="selectedSlot?.id === s.id ? 'primary' : 'default'" block @click="selectedSlot = s">
          {{ s.timeRange }} ({{ s.currentCount }}/{{ s.maxCount }})
        </van-button>
      </div>
      <van-button type="primary" block @click="book" style="margin:16px">确认预约</van-button>
    </div>

    <!-- 我的预约 -->
    <div v-if="currentView === 'my'" class="my">
      <van-empty v-if="myAppointments.length === 0" description="暂无预约记录" />
      <van-card v-for="a in myAppointments" :key="a.id" :title="a.packageName" :desc="`${a.appointDate} ${a.timeRange}`">
        <template #footer>
          <van-tag :type="a.status === 'CONFIRMED' ? 'success' : a.status === 'CANCELED' ? 'danger' : 'primary'">
            {{ a.status }}
          </van-tag>
          <van-button v-if="a.status === 'PENDING'" size="small" type="danger" @click="handleCancel(a.id)">取消</van-button>
        </template>
      </van-card>
      <van-button block @click="currentView = 'package'" style="margin:12px">继续预约</van-button>
    </div>
  </div>
</template>

<style scoped>
.appoint-page { min-height: 100vh; background: #f7f8fa; }
.list, .slot, .my { padding: 12px; }
.slots { display: flex; flex-direction: column; gap: 8px; margin: 12px 0; }
</style>