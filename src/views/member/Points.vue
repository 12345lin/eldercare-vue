<script setup>
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getPointsApi, listPointRecordsApi } from '@/api/member.js'
import { useUserStore } from '@/stores/user.js'

const userStore = useUserStore()
const points = ref(0)
const records = ref([])
const loading = ref(false)

onMounted(() => {
  loadData()
})

async function loadData() {
  loading.value = true
  try {
    const pts = await getPointsApi()
    points.value = pts
    const res = await listPointRecordsApi({ pageNum: 1, pageSize: 20 })
    records.value = res.list || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="points-page">
    <van-nav-bar title="我的积分" left-arrow @click-left="$router.back()" />

    <!-- 积分卡片 -->
    <div class="card">
      <div class="points-num">{{ points }}</div>
      <div class="points-label">当前积分</div>
      <div class="points-desc">积分用于预约体检抵扣费用</div>
    </div>

    <!-- 积分明细 -->
    <div class="section-title">积分明细</div>
    <van-list v-model:loading="loading" :finished="records.length === 0" loading-text="加载中..." finished-text="没有更多了">
      <van-cell v-for="r in records" :key="r.id" :title="r.description || '积分变动'" :label="r.createTime">
        <template #icon>
          <van-tag :type="r.amount > 0 ? 'success' : 'danger'">{{ r.amount > 0 ? '+' : '' }}{{ r.amount }}</van-tag>
        </template>
      </van-cell>
    </van-list>
  </div>
</template>

<style scoped>
.points-page { min-height: 100vh; background: #f7f8fa; }
.card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  text-align: center;
  padding: 40px 20px;
}
.points-num { font-size: 48px; font-weight: bold; }
.points-label { font-size: 16px; opacity: 0.9; margin-top: 8px; }
.points-desc { font-size: 13px; opacity: 0.7; margin-top: 8px; }
.section-title { padding: 16px; font-weight: bold; color: #333; }
</style>