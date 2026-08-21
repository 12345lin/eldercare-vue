<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { getDashboardApi } from '@/api/admin.js'
import * as echarts from 'echarts'

const data = ref({})
let chart = null

onMounted(async () => {
  await load()
  initChart()
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (chart) { chart.dispose(); chart = null }
})

async function load() {
  try {
    const res = await getDashboardApi()
    data.value = res || {}
  } catch (e) {
    console.error(e)
  }
}

function resize() { if (chart) chart.resize() }

function initChart() {
  const el = document.getElementById('dashChart')
  if (!el) return
  chart = echarts.init(el)
  const d = data.value
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 30, top: 40, bottom: 30 },
    xAxis: { type: 'category', data: ['总用户', '总预约', '总活动', '健康记录'] },
    yAxis: { type: 'value' },
    series: [{
      type: 'bar',
      barWidth: 40,
      data: [
        { value: d.totalUsers || 0, itemStyle: { color: '#b08d4f' } },
        { value: d.totalAppointments || 0, itemStyle: { color: '#c8a86b' } },
        { value: d.totalActivities || 0, itemStyle: { color: '#8a9bb5' } },
        { value: d.totalHealthRecords || 0, itemStyle: { color: '#7aa08a' } }
      ],
      label: { show: true, position: 'top', color: '#4a443c' }
    }]
  })
}

const cards = [
  { label: '总用户数', value: () => data.value.totalUsers, bg: 'linear-gradient(135deg,#f3e6cf,#e5cd9c)' },
  { label: '今日新增用户', value: () => data.value.todayNewUsers, bg: 'linear-gradient(135deg,#e3ecd9,#c6d8b8)' },
  { label: '待处理预约', value: () => data.value.pendingAppointments, bg: 'linear-gradient(135deg,#f7ecd0,#ecd7a0)' },
  { label: '进行中活动', value: () => data.value.activeActivities, bg: 'linear-gradient(135deg,#fbe3ce,#f7cfa5)' },
  { label: '健康记录数', value: () => data.value.totalHealthRecords, bg: 'linear-gradient(135deg,#f5e0e6,#ecc4cf)' },
  { label: '未读消息', value: () => data.value.unreadMessages, bg: 'linear-gradient(135deg,#dce8f5,#c6d9ef)' },
]
</script>

<template>
  <div class="dash-wrap">
    <div class="dash-hero">
      <div>
        <div class="dh-title">数据看板</div>
        <div class="dh-sub">颐锦康养 · 运营总览</div>
      </div>
      <el-button type="primary" round @click="load">刷新数据</el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card" v-for="c in cards" :key="c.label">
        <div class="stat-icon" :style="{ background: c.bg }">{{ c.icon }}</div>
        <div>
          <div class="stat-num">{{ c.value() ?? '--' }}</div>
          <div class="stat-label">{{ c.label }}</div>
        </div>
      </div>
    </div>

    <!-- 图表 -->
    <div class="chart-card">
      <div class="chart-title">数据分布</div>
      <div id="dashChart" style="height:300px"></div>
    </div>
  </div>
</template>

<style scoped>
.dash-wrap { padding: 20px; }
.dash-hero {
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff; border-radius: 16px;
  padding: 22px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;
}
.dh-title { font-size: 22px; font-weight: 700; }
.dh-sub { font-size: 13px; color: rgba(255,255,255,.65); margin-top: 4px; }

.stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 18px; }
.stat-card {
  background: #fff; border-radius: 14px; padding: 18px; display: flex; align-items: center; gap: 14px;
  box-shadow: 0 6px 20px rgba(160,130,80,.08);
}
.stat-icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.stat-num { font-size: 24px; font-weight: 700; color: #2d2a26; }
.stat-label { font-size: 12px; color: #8a8170; margin-top: 2px; }

.chart-card { background: #fff; border-radius: 14px; padding: 18px; box-shadow: 0 6px 20px rgba(160,130,80,.08); }
.chart-title { font-size: 16px; font-weight: 600; color: #2d2a26; margin-bottom: 12px; }
</style>
