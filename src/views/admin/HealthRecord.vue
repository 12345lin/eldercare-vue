<script setup>
import { ref, onMounted, onUnmounted, reactive, computed, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { listAdminUsersApi, listAdminHealthRecordsApi, getAdminHealthTrendApi, getAdminMemberDetailApi } from '@/api/admin.js'

const route = useRoute()
const userList = ref([])
const query = reactive({ keyword: '', pageNum: 1, pageSize: 50 })
const selectedUserId = ref(null)
const selectedUserName = ref('')

const healthRecords = ref([])
const healthTotal = ref(0)
const healthLoading = ref(false)
const healthQuery = reactive({ pageNum: 1, pageSize: 10 })
const trend = ref(null)
const chartRef = ref(null)
let chartInstance = null
const allHealthRecords = ref([]) // 全部记录用于画图

const detailAppointments = ref([])
const detailPoints = ref([])

// 指标映射
const INDICATOR_MAP = {
  systolic: { label: '收缩压', unit: 'mmHg', color: '#e74c3c' },
  diastolic: { label: '舒张压', unit: 'mmHg', color: '#3498db' },
  bloodSugar: { label: '血糖', unit: 'mmol/L', color: '#f39c12' },
  heartRate: { label: '心率', unit: '次/分', color: '#2ecc71' },
  bmi: { label: 'BMI', unit: '', color: '#9b59b6' }
}

// 计算均值
function avgOf(arr) {
  if (!arr || !arr.length) return '-'
  const vals = arr.filter(v => v != null)
  if (!vals.length) return '-'
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
}

// 格式化时间
function fmtTime(t) { return t ? t.slice(0, 16).replace('T', ' ') : '' }
function fmtDate(t) { return t ? String(t).slice(0, 10) : '' }

// 初始化图表
function initChart() {
  if (!chartRef.value || !allHealthRecords.value.length) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  // 按时间排序
  const sorted = [...allHealthRecords.value].sort((a, b) => 
    new Date(a.recordedTime || a.createTime) - new Date(b.recordedTime || b.createTime)
  )
  
  const times = sorted.map(r => fmtDate(r.recordedTime || r.createTime))
  
  // 收集各指标数据
  const series = []
  const colors = ['#e74c3c', '#3498db', '#f39c12', '#2ecc71', '#9b59b6']
  const keys = ['systolic', 'diastolic', 'bloodSugar', 'heartRate', 'bmi']
  
  keys.forEach((key, idx) => {
    const values = sorted.map(r => r[key])
    series.push({
      name: INDICATOR_MAP[key].label,
      type: 'line',
      data: values,
      smooth: true,
      symbol: 'circle',
      symbolSize: 4,
      lineStyle: { width: 2 },
      itemStyle: { color: colors[idx] },
      connectNulls: true
    })
  })

  chartInstance.setOption({
    title: { text: '健康指标趋势', left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 'normal', color: '#5a5245' } },
    tooltip: { trigger: 'axis', formatter: (params) => {
      let s = `<b>${params[0].axisValue}</b><br/>`
      params.forEach(p => {
        s += `${p.marker} ${p.seriesName}: ${p.value ?? '-'}<br/>`
      })
      return s
    }},
    legend: { data: series.map(s => s.name), top: 30, textStyle: { fontSize: 12 } },
    grid: { top: 80, bottom: 30, left: 50, right: 30 },
    xAxis: { type: 'category', data: times, axisLabel: { fontSize: 11, rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { fontSize: 11 } },
    series
  }, true)
}

// 加载用户列表
async function loadUsers() {
  try {
    const res = await listAdminUsersApi({ keyword: query.keyword, pageNum: 1, pageSize: 50 })
    userList.value = res.list || []
  } catch (e) {
    console.error(e)
  }
}

// 加载健康趋势
async function loadTrend(userId) {
  try {
    trend.value = await getAdminHealthTrendApi(userId)
    nextTick(() => initChart())
  } catch (e) {
    trend.value = null
    nextTick(() => initChart())
  }
}

// 加载健康记录（全部数据用于画图）
async function loadHealthRecords() {
  if (!selectedUserId.value) return
  healthLoading.value = true
  try {
    const res = await listAdminHealthRecordsApi(selectedUserId.value, { pageNum: 1, pageSize: 100 })
    healthRecords.value = (res.list || []).slice(0, healthQuery.pageSize)
    healthTotal.value = res.total || 0
    // 保存全部记录用于画图
    allHealthRecords.value = res.list || []
    nextTick(() => initChart())
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '加载健康记录失败')
  } finally {
    healthLoading.value = false
  }
}

// 加载会员详情
async function loadMemberDetail(userId) {
  try {
    const res = await getAdminMemberDetailApi(userId)
    detailAppointments.value = res?.recentAppointments || []
    detailPoints.value = res?.recentPointTransactions || []
  } catch (e) {
    console.error(e)
  }
}

// 选择会员
async function selectUser(userId) {
  if (!userId) {
    selectedUserName.value = ''
    healthRecords.value = []
    detailAppointments.value = []
    detailPoints.value = []
    trend.value = null
    nextTick(() => initChart())
    return
  }
  
  const user = userList.value.find(u => u.id === userId)
  selectedUserName.value = user?.realName || user?.phone || '未知用户'
  
  healthQuery.pageNum = 1
  healthRecords.value = []
  detailAppointments.value = []
  detailPoints.value = []
  
  await Promise.all([loadHealthRecords(), loadTrend(userId), loadMemberDetail(userId)])
}

// 分页变化
function handlePageChange(page) {
  healthQuery.pageNum = page
  loadHealthRecords()
}

// 监听趋势变化
watch(trend, () => {
  nextTick(() => initChart())
}, { deep: true })

// 窗口大小变化时调整图表
function handleResize() {
  chartInstance?.resize()
}

onMounted(async () => {
  await loadUsers()
  window.addEventListener('resize', handleResize)
  
  // 若 URL 带 userId，自动选中
  const userId = route.query.userId
  if (userId) {
    selectedUserId.value = Number(userId)
    if (!userList.value.some(u => String(u.id) === String(userId))) {
      userList.value.unshift({ id: Number(userId), phone: `用户#${userId}` })
    }
    await selectUser(Number(userId))
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div class="page-wrap">
    <!-- 会员选择器 -->
    <div class="selector-bar">
      <span class="selector-label">选择会员：</span>
      <el-select v-model="selectedUserId" placeholder="请选择会员" filterable clearable style="width:260px" @change="selectUser">
        <el-option v-for="u in userList" :key="u.id" :label="`${u.realName || u.phone} (${u.phone})`" :value="u.id" />
      </el-select>
    </div>

    <!-- 主内容区：左侧表格 + 右侧趋势图 -->
    <div class="main-content" v-if="selectedUserId">
      <!-- 左侧：健康记录表格 -->
      <div class="left-panel">
        <div class="panel-title">{{ selectedUserName }} 的健康记录</div>
        <el-table :data="healthRecords" v-loading="healthLoading" stripe>
          <el-table-column label="记录时间" width="150" align="center">
            <template #default="{ row }">{{ fmtTime(row.recordedTime || row.createTime) }}</template>
          </el-table-column>
          <el-table-column prop="systolic" label="收缩压" width="80" align="center">
            <template #default="{ row }">{{ row.systolic ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="diastolic" label="舒张压" width="80" align="center">
            <template #default="{ row }">{{ row.diastolic ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="bloodSugar" label="血糖" width="70" align="center">
            <template #default="{ row }">{{ row.bloodSugar ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="heartRate" label="心率" width="70" align="center">
            <template #default="{ row }">{{ row.heartRate ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="weight" label="体重" width="70" align="center">
            <template #default="{ row }">{{ row.weight ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="bmi" label="BMI" width="70" align="center">
            <template #default="{ row }">{{ row.bmi ?? '-' }}</template>
          </el-table-column>
          <el-table-column prop="memo" label="备注" min-width="100" show-overflow-tooltip align="center">
            <template #default="{ row }">{{ row.memo || '-' }}</template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="pager"
          background
          layout="total, prev, pager, next"
          :total="healthTotal"
          v-model:current-page="healthQuery.pageNum"
          v-model:page-size="healthQuery.pageSize"
          @current-change="handlePageChange"
        />
      </div>

      <!-- 右侧：健康趋势折线图 -->
      <div class="right-panel">
        <div class="panel-title">健康指标趋势</div>
        <div ref="chartRef" class="chart-container"></div>
        
        <!-- 统计摘要 -->
        <div class="stats-summary" v-if="allHealthRecords.length">
          <div class="stat-row" v-for="(label, key) in { systolic: '收缩压', diastolic: '舒张压', bloodSugar: '血糖', heartRate: '心率', bmi: 'BMI' }" :key="key">
            <span class="stat-label">{{ label }}均值</span>
            <span class="stat-value">{{ avgOf(allHealthRecords.map(r => r[key])) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 未选择会员 -->
    <el-empty v-else description="请先选择会员" />

    <!-- 最近预约 -->
    <template v-if="selectedUserId && detailAppointments.length">
      <div class="section-title">最近体检预约</div>
      <el-table :data="detailAppointments" stripe max-height="200">
        <el-table-column prop="packageId" label="套餐ID" width="90" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ { PENDING: '待确认', CONFIRMED: '已确认', CANCELED: '已取消', COMPLETED: '已完成' }[row.status] || row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下单时间" min-width="150" align="center">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 最近积分流水 -->
    <template v-if="selectedUserId && detailPoints.length">
      <div class="section-title">最近积分流水</div>
      <el-table :data="detailPoints" stripe max-height="200">
        <el-table-column label="类型" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.changeAmount > 0 ? 'success' : 'danger'">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变动" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.changeAmount > 0 ? '#67c23a' : '#f56c6c' }">{{ row.changeAmount > 0 ? '+' : '' }}{{ row.changeAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="说明" min-width="140" show-overflow-tooltip align="center" />
        <el-table-column label="时间" min-width="150" align="center">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>
    </template>
  </div>
</template>

<style scoped>
.page-wrap { padding: 20px; }

.selector-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(160,130,80,.06);
}
.selector-label { font-size: 14px; color: #5a5245; font-weight: 500; }

.main-content {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.left-panel {
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(160,130,80,.06);
}

.right-panel {
  width: 420px;
  flex-shrink: 0;
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(160,130,80,.06);
  display: flex;
  flex-direction: column;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #2d2a26;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0ebe0;
}

.chart-container {
  width: 100%;
  height: 280px;
  margin-bottom: 16px;
}

.stats-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0ebe0;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.stat-label { color: #8a8170; }
.stat-value { color: #2d2a26; font-weight: 600; }

.pager { margin-top: 14px; justify-content: flex-start; }

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #2d2a26;
  margin: 24px 0 12px;
}
</style>
