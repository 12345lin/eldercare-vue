<script setup>
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { listActivitiesApi, registerActivityApi, listMyActivitiesApi, checkInActivityApi } from '@/api/member.js'

const currentView = ref('list') // list / my
const activities = ref([])
const myActivities = ref([])

onMounted(() => {
  loadActivities()
})

async function loadActivities() {
  try {
    const res = await listActivitiesApi({ pageNum: 1, pageSize: 20 })
    activities.value = res.list || []
  } catch (e) {
    console.error(e)
  }
}

async function loadMyActivities() {
  try {
    const res = await listMyActivitiesApi({ pageNum: 1, pageSize: 20 })
    myActivities.value = res.list || []
    currentView.value = 'my'
  } catch (e) {
    console.error(e)
  }
}

async function handleRegister(id) {
  try {
    await registerActivityApi(id)
    showToast('报名成功')
    loadActivities()
  } catch (e) {
    console.error(e)
  }
}

async function handleCheckIn(id) {
  try {
    await checkInActivityApi(id)
    showToast('签到成功，+50积分')
    loadMyActivities()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="activities-page">
    <van-nav-bar :title="currentView === 'list' ? '社区活动' : '我的活动'" left-arrow @click-left="$router.back()" />

    <!-- 活动列表 -->
    <div v-if="currentView === 'list'" class="list">
      <van-empty v-if="activities.length === 0" description="暂无活动" />
      <van-card v-for="a in activities" :key="a.id" :title="a.title" :desc="`${a.activityStart?.slice(0,10)} ${a.activityStart?.slice(11,16)} | 剩余${a.maxParticipants - a.currentParticipants}人`">
        <template #tags>
          <van-tag :type="a.status === 'REGISTRATING' ? 'success' : 'primary'">{{ a.status }}</van-tag>
        </template>
        <template #footer>
          <van-button size="small" type="primary" @click="handleRegister(a.id)" :disabled="a.status !== 'REGISTRATING'">立即报名</van-button>
          <van-button size="small" @click="currentView = 'my'">我的活动</van-button>
        </template>
      </van-card>
    </div>

    <!-- 我的活动 -->
    <div v-if="currentView === 'my'" class="my">
      <van-empty v-if="myActivities.length === 0" description="暂无报名活动" />
      <van-card v-for="a in myActivities" :key="a.id" :title="a.title" :desc="`状态: ${a.status}`">
        <template #footer>
          <van-tag :type="a.checkInStatus === 'CHECKED_IN' ? 'success' : 'warning'">
            {{ a.checkInStatus === 'CHECKED_IN' ? '已签到' : '未签到' }}
          </van-tag>
          <van-button v-if="a.checkInStatus !== 'CHECKED_IN'" size="small" type="primary" @click="handleCheckIn(a.id)">签到</van-button>
        </template>
      </van-card>
      <van-button block @click="currentView = 'list'" style="margin:12px">返回活动列表</van-button>
    </div>
  </div>
</template>

<style scoped>
.activities-page { min-height: 100vh; background: #f7f8fa; }
.list, .my { padding: 12px; }
</style>