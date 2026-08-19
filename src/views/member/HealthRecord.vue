<script setup>
import { ref, onMounted } from 'vue'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { listHealthRecordsApi, addHealthRecordApi, deleteHealthRecordApi, getHealthTrendApi } from '@/api/member.js'
import { useUserStore } from '@/stores/user.js'
import * as echarts from 'echarts'

const userStore = useUserStore()
const records = ref([])
const trendData = ref({ systolic: [], diastolic: [], bloodSugar: [], heartRate: [] })
const showForm = ref(false)
const form = ref({ systolic: '', diastolic: '', bloodSugar: '', heartRate: '', weight: '', height: '' })
let chart = null

onMounted(() => {
  loadRecords()
})

async function loadRecords() {
  try {
    const res = await listHealthRecordsApi({ pageNum: 1, pageSize: 20 })
    records.value = res.list || []
    loadTrend()
  } catch (e) {
    console.error(e)
  }
}

async function loadTrend() {
  try {
    const res = await getHealthTrendApi()
    trendData.value = res || {}
    setTimeout(() => renderChart(), 100)
  } catch (e) {
    console.error(e)
  }
}

function renderChart() {
  const el = document.getElementById('trendChart')
  if (!el) return
  if (chart) chart.dispose()
  chart = echarts.init(el)
  const months = trendData.value.months || []
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['收缩压', '舒张压'] },
    xAxis: { type: 'category', data: months },
    yAxis: { type: 'value' },
    series: [
      { name: '收缩压', type: 'line', data: trendData.value.systolic || [], smooth: true, itemStyle: { color: '#667eea' } },
      { name: '舒张压', type: 'line', data: trendData.value.diastolic || [], smooth: true, itemStyle: { color: '#764ba2' } }
    ]
  })
}

async function handleAdd() {
  if (!form.value.systolic || !form.value.heartRate) {
    showToast('请填写必要信息')
    return
  }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await addHealthRecordApi(form.value)
    closeToast()
    showToast('添加成功')
    showForm.value = false
    form.value = { systolic: '', diastolic: '', bloodSugar: '', heartRate: '', weight: '', height: '' }
    loadRecords()
  } catch (e) {
    closeToast()
    console.error(e)
  }
}

async function handleDelete(id) {
  try {
    await deleteHealthRecordApi(id)
    showToast('已删除')
    loadRecords()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="health-page">
    <van-nav-bar title="健康记录" left-arrow @click-left="$router.back()" fixed>
      <template #right>
        <van-button size="small" type="primary" @click="showForm = true">+ 添加</van-button>
      </template>
    </van-nav-bar>

    <!-- 趋势图表 -->
    <div class="chart-box" v-if="trendData.months?.length">
      <div id="trendChart" style="height:200px"></div>
    </div>

    <!-- 记录列表 -->
    <div class="list">
      <van-empty v-if="records.length === 0" description="暂无健康记录" />
      <van-cell v-for="r in records" :key="r.id" title="记录详情" is-link @click="showForm = true">
        <template #icon>
          <van-tag type="primary">{{ r.createTime?.slice(0, 10) }}</van-tag>
        </template>
        <template #right-icon>
          <span class="val">血压 {{ r.systolic }}/{{ r.diasolic }}mmHg</span>
          <van-icon name="delete-o" color="#ee0a24" @click.stop="handleDelete(r.id)" />
        </template>
      </van-cell>
    </div>

    <!-- 添加弹窗 -->
    <van-popup v-model:show="showForm" position="bottom" round>
      <div class="form">
        <van-field v-model="form.systolic" label="收缩压" placeholder="mmHg" type="number" />
        <van-field v-model="form.diastolic" label="舒张压" placeholder="mmHg" type="number" />
        <van-field v-model="form.bloodSugar" label="血糖" placeholder="mmol/L" type="number" />
        <van-field v-model="form.heartRate" label="心率" placeholder="次/分" type="number" />
        <van-field v-model="form.weight" label="体重" placeholder="kg" type="number" />
        <van-field v-model="form.height" label="身高" placeholder="cm" type="number" />
        <van-button type="primary" block @click="handleAdd" style="margin-top:16px">保存</van-button>
        <van-button plain block @click="showForm = false" style="margin-top:12px">取消</van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.health-page { padding-bottom: 20px; }
.chart-box { background: #fff; margin: 12px; border-radius: 12px; padding: 12px; }
.list { margin: 12px; background: #fff; border-radius: 12px; overflow: hidden; }
.val { color: #667eea; font-weight: bold; }
.form { padding: 16px; }
</style>